import { useState, FormEvent } from 'react';
import { useApp } from '../context/AppContext';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile as updateFirebaseProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Eye, EyeOff, Lock, Mail, UserPlus, LogIn, User, Sparkles, ClipboardCopy, CheckCircle } from 'lucide-react';

interface AuthProps {
  onNavigate: (tab: string) => void;
}

export default function Auth({ onNavigate }: AuthProps) {
  const { t, refreshProfile } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoCopied, setDemoCopied] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password || (!isLogin && !fullName)) {
      setError('Please fill in all fields. (कृपया सर्व माहिती भरा)');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        // Log in
        await signInWithEmailAndPassword(auth, email.trim(), password);
        await refreshProfile();
        onNavigate('dashboard');
      } else {
        // Register
        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const firebaseUser = userCredential.user;

        // Set Firebase display name
        await updateFirebaseProfile(firebaseUser, {
          displayName: fullName.trim()
        });

        // Initialize Firestore profile record
        await setDoc(doc(db, 'profiles', firebaseUser.uid), {
          uid: firebaseUser.uid,
          fullName: fullName.trim(),
          email: email.trim(),
          preferredLanguage: 'en',
          createdAt: new Date().toISOString()
        });

        await refreshProfile();
        onNavigate('dashboard');
      }
    } catch (err: any) {
      console.error('Authentication Error:', err);
      // Translate common Firebase errors simply
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setError('Incorrect email address or password. Please try again.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('An account with this email already exists.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters long.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else {
        setError(err.message || 'Authentication failed. Please verify your details.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async () => {
    setError('');
    setLoading(true);
    const demoEmail = 'rahul.sharma.demo@gmail.com';
    const demoPass = 'HealthMate@123';

    try {
      try {
        // Try signing in first
        await signInWithEmailAndPassword(auth, demoEmail, demoPass);
      } catch (signInErr: any) {
        // If user does not exist, automatically sign up and seed the exact profile requested
        console.log("Demo user does not exist. Creating and seeding demo profile...");
        const userCredential = await createUserWithEmailAndPassword(auth, demoEmail, demoPass);
        const firebaseUser = userCredential.user;

        await updateFirebaseProfile(firebaseUser, {
          displayName: 'Rahul Sharma'
        });

        await setDoc(doc(db, 'profiles', firebaseUser.uid), {
          uid: firebaseUser.uid,
          fullName: 'Rahul Sharma',
          email: demoEmail,
          age: '32',
          gender: 'Male',
          bloodGroup: 'B+',
          height: '175',
          weight: '72',
          allergies: 'Dust Allergy',
          medicalConditions: 'Mild Asthma',
          emergencyContactName: 'Priya Sharma',
          emergencyContactNumber: '9876543210',
          preferredLanguage: 'en',
          profilePicUrl: 'preset_runner',
          createdAt: new Date().toISOString()
        });
      }

      await refreshProfile();
      onNavigate('dashboard');
    } catch (err: any) {
      console.error('Quick Demo Login Error:', err);
      setError('Quick Demo login failed. Please type credentials manually.');
    } finally {
      setLoading(false);
    }
  };

  const copyDemoToClipboard = () => {
    const textToCopy = `Email: rahul.sharma.demo@gmail.com\nPassword: HealthMate@123`;
    navigator.clipboard.writeText(textToCopy);
    setDemoCopied(true);
    setTimeout(() => setDemoCopied(false), 3000);
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-80px)] py-12 px-4 flex flex-col items-center justify-center gap-6 dark:bg-zinc-950">
      
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-100 p-6 md:p-8 dark:bg-zinc-900 dark:border-zinc-800">
        
        {/* Header Title with localized translations */}
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
            {isLogin ? t('authTitleLogin') : t('authTitleRegister')}
          </h2>
          <p className="text-xs md:text-sm font-bold text-gray-400 uppercase tracking-widest mt-1.5">
            HealthMate AI Security
          </p>
        </div>

        {/* Error Alert Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 text-red-800 rounded-2xl text-sm font-bold flex gap-2.5 items-center dark:bg-red-950/20 dark:border-red-900/40 dark:text-red-400">
            <span className="text-xl shrink-0">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Full Name (Only for Registration) */}
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-700 dark:text-zinc-300 uppercase tracking-wide">
                {t('authFullName')}
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="auth-name-input"
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-2xl outline-none font-bold text-gray-900 transition-all text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
              {t('authEmail')}
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="auth-email-input"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-2xl outline-none font-bold text-gray-900 transition-all text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                disabled={loading}
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
              {t('authPassword')}
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="auth-password-input"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-12 py-3 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-2xl outline-none font-bold text-gray-900 transition-all text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-zinc-200 cursor-pointer p-1"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm md:text-base rounded-2xl shadow-md transition-all duration-150 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:transform-none select-none mt-2 cursor-pointer"
          >
            {isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            <span>{loading ? t('updating') : isLogin ? t('login') : t('register')}</span>
          </button>

        </form>

        {/* Auth Toggle Link */}
        <div className="text-center mt-6">
          <button
            id="auth-toggle-btn"
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-emerald-600 hover:text-emerald-700 font-extrabold text-sm uppercase tracking-wide cursor-pointer dark:text-emerald-400"
          >
            {isLogin ? t('authNoAccount') : t('authHaveAccount')}
          </button>
        </div>

      </div>

      {/* Professional Demo / Test User Card */}
      <div className="w-full max-w-md bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-100/85 rounded-3xl p-6 dark:from-zinc-900 dark:to-zinc-900/90 dark:border-zinc-800/80 shadow-md">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white text-base">
            👤
          </div>
          <div>
            <h3 className="font-extrabold text-sm md:text-base text-gray-900 dark:text-white uppercase tracking-tight">
              Test User Credentials
            </h3>
            <p className="text-[10px] md:text-xs text-emerald-700 font-bold uppercase tracking-widest dark:text-emerald-400">
              Instant Demo Experience
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs md:text-sm font-semibold text-gray-700 dark:text-zinc-300">
          <div className="bg-white/80 dark:bg-zinc-850 p-3.5 rounded-2xl border border-emerald-100/50 dark:border-zinc-800 space-y-2">
            <div className="flex justify-between items-center gap-2">
              <span className="text-gray-400 uppercase tracking-widest text-[10px] font-bold">Email</span>
              <span className="font-black font-mono text-gray-900 dark:text-emerald-400">rahul.sharma.demo@gmail.com</span>
            </div>
            <div className="flex justify-between items-center gap-2 border-t border-gray-100 dark:border-zinc-800 pt-2">
              <span className="text-gray-400 uppercase tracking-widest text-[10px] font-bold">Password</span>
              <span className="font-black font-mono text-gray-900 dark:text-emerald-400">HealthMate@123</span>
            </div>
          </div>

          <div className="text-[11px] md:text-xs text-gray-500 font-medium leading-relaxed dark:text-zinc-400 space-y-1 bg-gray-50 dark:bg-zinc-800/40 p-3 rounded-2xl border border-gray-100 dark:border-zinc-800">
            <span className="font-black text-gray-800 dark:text-zinc-200 block uppercase tracking-wide text-[10px] mb-1">Pre-Seeded Medical Profile:</span>
            <div className="grid grid-cols-2 gap-y-1 gap-x-3">
              <div>• Name: <b className="text-gray-700 dark:text-zinc-300">Rahul Sharma (32, M)</b></div>
              <div>• Blood Group: <b className="text-gray-700 dark:text-zinc-300">B+</b></div>
              <div>• Height/Weight: <b className="text-gray-700 dark:text-zinc-300">175cm / 72kg</b></div>
              <div>• Allergy: <b className="text-gray-700 dark:text-zinc-300">Dust Allergy</b></div>
              <div className="col-span-2">• Condition: <b className="text-gray-700 dark:text-zinc-300">Mild Asthma (दमा)</b></div>
              <div className="col-span-2">• Emergency: <b className="text-gray-700 dark:text-zinc-300">Priya Sharma (9876543210)</b></div>
            </div>
          </div>

          <div className="flex gap-2.5 pt-1.5">
            <button
              onClick={handleQuickDemoLogin}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black text-xs md:text-sm uppercase tracking-wider rounded-2xl shadow-sm transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>Instant Demo Login</span>
            </button>
            <button
              onClick={copyDemoToClipboard}
              className="flex items-center justify-center p-3 bg-white hover:bg-gray-100 text-gray-600 border border-gray-200 rounded-2xl shadow-sm cursor-pointer transition-colors dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-700"
              title="Copy Credentials"
            >
              {demoCopied ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <ClipboardCopy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
