import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Profile from './pages/Profile';
import { ChatTab } from './types';
import { Heart, ShieldAlert, Phone } from 'lucide-react';

function AppContent() {
  const { user, profile, loading, t } = useApp();
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [activeChatTab, setActiveChatTab] = useState<ChatTab>('questions');

  // Handle cross-page navigation with chat tab context
  const handleNavigate = (pageId: string, chatTab?: ChatTab) => {
    setCurrentTab(pageId);
    if (chatTab) {
      setActiveChatTab(chatTab);
    }
  };

  // Redirect to dashboard (or profile if incomplete) if logged in
  useEffect(() => {
    if (!loading) {
      if (user) {
        const isProfileIncomplete = !profile || !profile.age || !profile.gender;
        if (isProfileIncomplete) {
          setCurrentTab('profile');
        } else if (currentTab === 'home' || currentTab === 'auth') {
          setCurrentTab('dashboard');
        }
      } else if (!user && (currentTab === 'dashboard' || currentTab === 'chat' || currentTab === 'profile')) {
        setCurrentTab('home');
      }
    }
  }, [user, profile, loading, currentTab]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center dark:bg-zinc-950 text-emerald-600 dark:text-emerald-400">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin dark:border-zinc-800 dark:border-t-emerald-400"></div>
          <span className="font-extrabold text-lg uppercase tracking-wider animate-pulse">HealthMate AI is Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-zinc-950">
      
      {/* Universal Sticky Localized Header Navigation */}
      <Navbar currentTab={currentTab} onNavigate={handleNavigate} />

      {/* Main Page Content Body with fade-in effect */}
      <main className="flex-grow animate-fade-in">
        {currentTab === 'home' && <Home onNavigate={handleNavigate} />}
        {currentTab === 'auth' && <Auth onNavigate={handleNavigate} />}
        {currentTab === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
        {currentTab === 'chat' && <Chat initialTab={activeChatTab} />}
        {currentTab === 'profile' && <Profile onNavigate={handleNavigate} />}
      </main>

      {/* Persistent Footer with Emergency Callout and India Helplines */}
      <footer className="bg-gray-900 text-gray-400 border-t-4 border-emerald-700 py-12 px-4 dark:bg-zinc-980">
        <div className="max-w-5xl mx-auto space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-white font-black text-lg uppercase tracking-wider">
                <Heart className="w-5 h-5 text-emerald-500 fill-emerald-500" />
                <span>HealthMate AI Assist</span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed font-semibold">
                Multilingual health awareness, symptom explanation, and preventive care guidance right in your hands. Made accessible for rural, elderly, and first-time mobile users in India.
              </p>
            </div>

            <div className="space-y-4">
              <span className="text-sm font-black text-red-400 uppercase tracking-widest block">
                🚨 CRITICAL HELPLINES (INDIA)
              </span>
              <div className="grid grid-cols-2 gap-3.5 text-sm font-bold text-gray-300">
                <a href="tel:108" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 text-red-500" />
                  <span>Ambulance: <b>108</b></span>
                </a>
                <a href="tel:112" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 text-red-500" />
                  <span>National Emergency: <b>112</b></span>
                </a>
                <a href="tel:104" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 text-red-500" />
                  <span>Health advice: <b>104</b></span>
                </a>
                <a href="tel:14416" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 text-red-500" />
                  <span>Tele-MANAS: <b>14416</b></span>
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6 text-center space-y-2 text-xs font-semibold text-gray-500">
            <p>
              © {new Date().getFullYear()} HealthMate AI. This application is for educational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment.
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
