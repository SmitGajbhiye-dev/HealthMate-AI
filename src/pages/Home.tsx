import { useApp } from '../context/AppContext';
import MedicalDisclaimer from '../components/MedicalDisclaimer';
import { Heart, Activity, CheckCircle2, Languages, HelpCircle, PhoneCall, ShieldAlert, ArrowRight } from 'lucide-react';

interface HomeProps {
  onNavigate: (tab: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const { user, t, language, setLanguage } = useApp();

  const handleStart = () => {
    if (user) {
      onNavigate('dashboard');
    } else {
      onNavigate('auth');
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-16 dark:bg-zinc-950 dark:text-zinc-100">
      
      {/* Hero Section */}
      <header className="relative bg-gradient-to-br from-emerald-600 via-teal-700 to-emerald-800 text-white overflow-hidden py-16 md:py-24">
        {/* Abstract design elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_40%)]"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-500 rounded-full blur-2xl opacity-30"></div>
        
        <div className="max-w-5xl mx-auto px-4 text-center relative">
          
          {/* Welcome Language Prompt Badge */}
          <div className="inline-flex items-center gap-2.5 bg-white/10 hover:bg-white/15 px-4 py-2 rounded-full text-sm font-extrabold mb-8 border border-white/10 shadow-sm backdrop-blur-md">
            <Languages className="w-4 h-4 text-emerald-300 animate-pulse" />
            <span className="tracking-wide">English • हिन्दी • मराठी</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight mb-6 uppercase">
            {t('heroTitle')}
          </h1>
          
          <p className="text-base md:text-lg text-emerald-100 font-semibold max-w-2xl mx-auto leading-relaxed mb-10">
            {t('heroSubtitle')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              id="hero-start-btn"
              onClick={handleStart}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-white text-emerald-800 hover:bg-emerald-50 active:bg-gray-100 font-bold text-base md:text-lg shadow-lg transition-all duration-150 transform hover:-translate-y-0.5 active:translate-y-0 select-none cursor-pointer"
            >
              <span>{t('getStarted')}</span>
            </button>
            
            {/* Quick Lang selection chips */}
            <div className="flex gap-2">
              <button
                onClick={() => setLanguage('en')}
                className={`px-4.5 py-1.5 rounded-xl text-sm font-extrabold border transition-all cursor-pointer ${
                  language === 'en' ? 'bg-white/20 border-white text-white scale-105 shadow-sm' : 'border-white/20 text-emerald-200 hover:bg-white/5'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-4.5 py-1.5 rounded-xl text-sm font-extrabold border transition-all cursor-pointer ${
                  language === 'hi' ? 'bg-white/20 border-white text-white scale-105 shadow-sm' : 'border-white/20 text-emerald-200 hover:bg-white/5'
                }`}
              >
                हिन्दी
              </button>
              <button
                onClick={() => setLanguage('mr')}
                className={`px-4.5 py-1.5 rounded-xl text-sm font-extrabold border transition-all cursor-pointer ${
                  language === 'mr' ? 'bg-white/20 border-white text-white scale-105 shadow-sm' : 'border-white/20 text-emerald-200 hover:bg-white/5'
                }`}
              >
                मराठी
              </button>
            </div>
          </div>

        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 mt-12 md:mt-16 space-y-12">
        
        {/* Core Disclaimer Box */}
        <MedicalDisclaimer />

        {/* About App Section */}
        <section className="bg-white rounded-3xl p-6 md:p-10 border border-gray-200 shadow-sm grid md:grid-cols-12 gap-8 items-center dark:bg-zinc-900 dark:border-zinc-800">
          <div className="md:col-span-7 space-y-4">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight dark:text-white uppercase">
              {t('aboutTitle')}
            </h2>
            <p className="text-gray-600 text-base md:text-lg leading-relaxed font-semibold dark:text-zinc-300">
              {t('aboutDesc')}
            </p>
            <div className="pt-2">
              <button
                onClick={handleStart}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <span>{user ? 'Go to Dashboard' : 'Create Free Account'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="md:col-span-5 flex justify-center">
            {/* Elegant high-contrast graphic representation */}
            <div className="w-full max-w-[280px] aspect-square bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-[2.5rem] p-6 shadow-inner relative overflow-hidden transform rotate-3 flex flex-col justify-between text-white">
              <div className="flex justify-between items-start">
                <Heart className="w-10 h-10 fill-white" />
                <span className="text-xs font-black bg-white/20 px-2.5 py-1 rounded-full border border-white/25">HEALTH SECURE</span>
              </div>
              <div>
                <span className="text-xs font-black tracking-widest uppercase block text-teal-100">PROUDLY MADE</span>
                <span className="text-2xl font-black leading-tight">MATE FOR EVERYONE</span>
              </div>
              <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white uppercase">
              {t('featuresTitle')}
            </h2>
            <p className="text-sm md:text-base font-bold text-gray-500 mt-1 dark:text-zinc-400">
              Designed specifically with large visual elements for elder and rural care.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="bg-white p-6 rounded-3xl border border-gray-200 dark:bg-zinc-900 dark:border-zinc-800 flex gap-4 items-start shadow-sm">
              <div className="p-3 bg-emerald-50 rounded-2xl dark:bg-emerald-950/40 shrink-0">
                <span className="text-3xl">💬</span>
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-lg md:text-xl dark:text-white">{t('feature1Title')}</h3>
                <p className="text-sm md:text-base text-gray-600 font-semibold mt-1 dark:text-zinc-350 leading-relaxed">{t('feature1Desc')}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-200 dark:bg-zinc-900 dark:border-zinc-800 flex gap-4 items-start shadow-sm">
              <div className="p-3 bg-teal-50 rounded-2xl dark:bg-teal-950/40 shrink-0">
                <span className="text-3xl">🤒</span>
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-lg md:text-xl dark:text-white">{t('feature2Title')}</h3>
                <p className="text-sm md:text-base text-gray-600 font-semibold mt-1 dark:text-zinc-350 leading-relaxed">{t('feature2Desc')}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-200 dark:bg-zinc-900 dark:border-zinc-800 flex gap-4 items-start shadow-sm">
              <div className="p-3 bg-sky-50 rounded-2xl dark:bg-sky-950/40 shrink-0">
                <span className="text-3xl">🛡</span>
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-lg md:text-xl dark:text-white">{t('feature3Title')}</h3>
                <p className="text-sm md:text-base text-gray-600 font-semibold mt-1 dark:text-zinc-350 leading-relaxed">{t('feature3Desc')}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-200 dark:bg-zinc-900 dark:border-zinc-800 flex gap-4 items-start shadow-sm">
              <div className="p-3 bg-indigo-50 rounded-2xl dark:bg-indigo-950/40 shrink-0">
                <span className="text-3xl">🔊</span>
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-lg md:text-xl dark:text-white">{t('feature4Title')}</h3>
                <p className="text-sm md:text-base text-gray-600 font-semibold mt-1 dark:text-zinc-350 leading-relaxed">{t('feature4Desc')}</p>
              </div>
            </div>

          </div>
        </section>

        {/* How It Works progressive visual guide */}
        <section className="bg-emerald-900 text-white rounded-3xl p-6 md:p-10 border-2 border-emerald-800 shadow-lg relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
          <div className="relative space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">{t('howItWorksTitle')}</h2>
              <p className="text-sm text-emerald-200 font-bold mt-1">Ready in three quick and simple steps.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
                <h3 className="font-black text-lg md:text-xl mb-1 text-emerald-300">{t('howItWorksStep1')}</h3>
                <p className="text-sm font-medium leading-relaxed text-emerald-100">{t('howItWorksStep1Desc')}</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
                <h3 className="font-black text-lg md:text-xl mb-1 text-emerald-300">{t('howItWorksStep2')}</h3>
                <p className="text-sm font-medium leading-relaxed text-emerald-100">{t('howItWorksStep2Desc')}</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
                <h3 className="font-black text-lg md:text-xl mb-1 text-emerald-300">{t('howItWorksStep3')}</h3>
                <p className="text-sm font-medium leading-relaxed text-emerald-100">{t('howItWorksStep3Desc')}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Emergency Panel */}
        <section className="bg-red-50 rounded-3xl p-6 md:p-8 border-2 border-red-200 text-center dark:bg-red-950/10 dark:border-red-900/40">
          <div className="flex justify-center mb-3">
            <div className="bg-red-600 text-white p-3 rounded-full shadow-md">
              <PhoneCall className="w-8 h-8 animate-bounce" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-red-900 dark:text-red-400 uppercase tracking-tight mb-2">
            {t('emergencyTitle')}
          </h2>
          <p className="text-red-700 dark:text-red-300 font-bold text-sm md:text-base max-w-2xl mx-auto leading-relaxed mb-6">
            If you have chest pain, heavy bleeding, difficulty breathing, or suicidal thoughts, call immediate emergency help immediately!
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-lg md:text-xl font-extrabold text-red-800 dark:text-red-400 bg-white/70 py-3 px-6 rounded-2xl max-w-lg mx-auto border border-red-100 dark:bg-zinc-900/60 dark:border-zinc-800">
            <span>🚑 Ambulance: <b className="text-red-600 text-2xl font-black">108</b></span>
            <span className="hidden sm:inline">•</span>
            <span>🚨 National Help: <b className="text-red-600 text-2xl font-black">112</b></span>
          </div>
        </section>

      </div>
    </div>
  );
}
