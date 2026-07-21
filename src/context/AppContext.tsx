import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Language, UserProfile, TranslationSet } from '../types';
import { translations } from '../translations';

interface AppContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  language: Language;
  t: (key: keyof TranslationSet) => string;
  setLanguage: (lang: Language) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('healthmate_lang');
      return (saved as Language) || 'en';
    } catch {
      return 'en';
    }
  });

  // Load and subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await fetchAndSyncProfile(firebaseUser);
      } else {
        setProfile(null);
        // Do not reset languageState to 'en' when logging out, preserve their localStorage preference!
        const saved = localStorage.getItem('healthmate_lang') as Language;
        if (saved) {
          setLanguageState(saved);
        } else {
          setLanguageState('en');
        }
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchAndSyncProfile = async (firebaseUser: User) => {
    try {
      const docRef = doc(db, 'profiles', firebaseUser.uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        setProfile(data);
        if (data.preferredLanguage) {
          setLanguageState(data.preferredLanguage);
          localStorage.setItem('healthmate_lang', data.preferredLanguage);
        }
      } else {
        // Create initial default profile in Firestore if it doesn't exist
        const initialProfile: UserProfile = {
          uid: firebaseUser.uid,
          fullName: firebaseUser.displayName || 'HealthMate User',
          email: firebaseUser.email || '',
          preferredLanguage: language || 'en',
          createdAt: new Date().toISOString()
        };
        await setDoc(docRef, initialProfile);
        setProfile(initialProfile);
        localStorage.setItem('healthmate_lang', language || 'en');
      }
    } catch (error) {
      console.error('Error fetching or creating user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (!user) return;
    try {
      const docRef = doc(db, 'profiles', user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        setProfile(data);
        if (data.preferredLanguage) {
          setLanguageState(data.preferredLanguage);
          localStorage.setItem('healthmate_lang', data.preferredLanguage);
        }
      }
    } catch (error) {
      console.error('Error refreshing profile:', error);
    }
  };

  // Set Language (local state + Firestore sync + localStorage)
  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('healthmate_lang', lang);
    if (user && profile) {
      try {
        const updatedProfile = { ...profile, preferredLanguage: lang };
        setProfile(updatedProfile);
        await setDoc(doc(db, 'profiles', user.uid), updatedProfile, { merge: true });
      } catch (error) {
        console.error('Error syncing language selection to Firestore:', error);
      }
    }
  };

  // Update Profile details in state, Firestore and localStorage
  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user || !profile) return;
    try {
      const updatedProfile = { ...profile, ...updates };
      setProfile(updatedProfile);
      if (updates.preferredLanguage) {
        setLanguageState(updates.preferredLanguage);
        localStorage.setItem('healthmate_lang', updates.preferredLanguage);
      }
      await setDoc(doc(db, 'profiles', user.uid), updatedProfile, { merge: true });
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  };

  // Translation helper function
  const t = (key: keyof TranslationSet): string => {
    const set = translations[language] || translations['en'];
    return set[key] || translations['en'][key] || String(key);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        profile,
        loading,
        language,
        t,
        setLanguage,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
