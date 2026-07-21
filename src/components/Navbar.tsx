import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import LanguageSelector from './LanguageSelector';
import EmergencyAlert from './EmergencyAlert';
import UserAvatar from './UserAvatar';
import { Heart, Menu, X, LayoutDashboard, MessageSquarePlus, User, LogOut, Info } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
}

export default function Navbar({ currentTab, onNavigate }: NavbarProps) {
  const { user, profile, t } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onNavigate('home');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const isProfileIncomplete = user && (!profile || !profile.age || !profile.gender);

  const navItems = user
    ? isProfileIncomplete
      ? [
          { id: 'profile', label: `${t('profile')} (Required)`, icon: User },
        ]
      : [
          { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
          { id: 'chat', label: t('chat'), icon: MessageSquarePlus },
          { id: 'profile', label: t('profile'), icon: User },
        ]
    : [
        { id: 'home', label: t('home'), icon: Info },
      ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-40 bg-white border-b-2 border-gray-100 shadow-sm dark:bg-zinc-950 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo & Name */}
          <div 
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 cursor-pointer active:scale-95 transition-all duration-150 shrink-0"
          >
            <div className="bg-emerald-600 p-2.5 rounded-2xl shadow-md shadow-emerald-200 dark:shadow-none">
              <Heart className="w-6 h-6 text-white fill-white animate-pulse" />
            </div>
            <span className="text-xl md:text-2xl font-black tracking-tight text-gray-900 dark:text-white uppercase">
              {t('brand')}
            </span>
          </div>

          {/* Desktop Right Side Control Group */}
          <div className="hidden lg:flex items-center gap-5">
            
            {/* Desktop Nav Links */}
            <div className="flex gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-link-${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-base font-bold transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-900'
                    }`}
                  >
                    {item.id === 'profile' ? (
                      <UserAvatar profilePicUrl={profile?.profilePicUrl} fullName={profile?.fullName} className="w-5 h-5 text-[8px] border-none shadow-none" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Professional Divider */}
            <div className="h-6 w-[1.5px] bg-gray-200 dark:bg-zinc-800" aria-hidden="true" />

            {/* Language Selection */}
            <LanguageSelector />

            {/* Quick Emergency Trigger */}
            <EmergencyAlert showButton={true} compact={true} />

            {/* Logged In Status / Auth Buttons */}
            {user ? (
              <button
                id="logout-nav-btn"
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2.5 text-base font-bold rounded-xl text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 cursor-pointer transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>{t('logout')}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  id="login-nav-btn"
                  onClick={() => handleNavClick('auth')}
                  className="px-4 py-2.5 text-base font-bold text-gray-700 hover:text-gray-900 cursor-pointer dark:text-zinc-350 dark:hover:text-white"
                >
                  {t('login')}
                </button>
                <button
                  id="register-nav-btn"
                  onClick={() => handleNavClick('auth')}
                  className="px-5 py-2.5 text-base font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md cursor-pointer transition-all active:scale-95"
                >
                  {t('register')}
                </button>
              </div>
            )}

          </div>

          {/* Tablet & Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center gap-2">
            <EmergencyAlert showButton={true} compact={true} />
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl border-2 border-gray-200 hover:bg-gray-100 text-gray-700 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t-2 border-gray-100 bg-white px-4 py-6 space-y-5 shadow-inner dark:bg-zinc-950 dark:border-zinc-800">
          
          {/* Mobile Language Selection */}
          <div className="bg-gray-50 p-3 rounded-2xl dark:bg-zinc-900 flex flex-col gap-2">
            <span className="text-xs font-bold text-gray-500 uppercase px-2">Language / भाषा / भाषा</span>
            <LanguageSelector />
          </div>

          {/* Mobile Nav Links */}
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`mobile-nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-lg font-black transition-all ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                      : 'text-gray-700 hover:bg-gray-50 dark:text-zinc-300'
                  }`}
                >
                  {item.id === 'profile' ? (
                    <UserAvatar profilePicUrl={profile?.profilePicUrl} fullName={profile?.fullName} className="w-6 h-6 text-[10px] border-none shadow-none" />
                  ) : (
                    <Icon className="w-5 h-5 shrink-0" />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-gray-100 pt-4 dark:border-zinc-800">
            {user ? (
              <button
                id="mobile-logout-btn"
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-lg font-black text-red-600 hover:bg-red-50 dark:text-red-400"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span>{t('logout')}</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3.5">
                <button
                  id="mobile-login-btn"
                  onClick={() => handleNavClick('auth')}
                  className="px-4 py-3.5 rounded-xl text-center text-lg font-black bg-gray-100 hover:bg-gray-200 text-gray-800 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  {t('login')}
                </button>
                <button
                  id="mobile-register-btn"
                  onClick={() => handleNavClick('auth')}
                  className="px-4 py-3.5 rounded-xl text-center text-lg font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
                >
                  {t('register')}
                </button>
              </div>
            )}
          </div>

        </div>
      )}
    </nav>
  );
}
