import { useApp } from '../context/AppContext';
import MedicalDisclaimer from '../components/MedicalDisclaimer';
import UserAvatar from '../components/UserAvatar';
import { ChatTab } from '../types';
import { 
  MessageSquare, AlertTriangle, ShieldCheck, BookOpen, FileText, 
  UserCircle2, Settings, ArrowRight, HeartPulse, Sparkles, Lightbulb
} from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  onNavigate: (tab: string, chatTab?: ChatTab) => void;
}

// 7 Predefined Health Tips for daily rotation with translation support
const HEALTH_TIPS = [
  {
    en: "Drink enough water. Try to drink at least 8 to 10 glasses of clean water daily to stay well hydrated.",
    hi: "पर्याप्त पानी पिएं। शरीर में पानी की कमी से बचने के लिए रोजाना कम से कम 8 से 10 गिलास साफ पानी जरूर पिएं।",
    mr: "पुरेसे पाणी प्या. शरीरातील पाण्याचे प्रमाण टिकवून ठेवण्यासाठी रोज किमान ८ ते १० ग्लास स्वच्छ पाणी प्या."
  },
  {
    en: "Wash your hands regularly. Use soap and clean water for at least 20 seconds, especially before eating.",
    hi: "नियमित रूप से हाथ धोएं। विशेष रूप से खाने से पहले कम से कम 20 सेकंड के लिए साबुन और साफ पानी का उपयोग करें।",
    mr: "नियमितपणे हात धुवा. जेवणापूर्वी आणि बाहेरून आल्यावर किमान २० सेकंद साबण आणि स्वच्छ पाण्याने हात धुवा."
  },
  {
    en: "Get 7–9 hours of sleep. Deep rest boosts your immunity, keeps you energetic, and keeps your mind clear.",
    hi: "7-9 घंटे की नींद लें। गहरी नींद आपकी रोग प्रतिरोधक क्षमता को बढ़ाती है और आपको दिनभर ऊर्जावान रखती है।",
    mr: "७-९ तास झोप घ्या. पुरेशी झोप घेतल्याने तुमची रोगप्रतिकारशक्ती वाढते आणि मनाला ताजेतवाने वाटते."
  },
  {
    en: "Exercise for at least 30 minutes. A simple brisk walk, stretching, or yoga keeps your heart and joints healthy.",
    hi: "कम से कम 30 मिनट व्यायाम करें। एक साधारण तेज सैर, स्ट्रेचिंग या योग आपके हृदय और जोड़ों को स्वस्थ रखता है।",
    mr: "किमान ३० मिनिटे व्यायाम करा. रोज थोडा वेळ चालणे, योगासने किंवा हलका व्यायाम केल्याने तुमचे हृदय आणि सांधे निरोगी राहतात."
  },
  {
    en: "Eat fresh fruits and vegetables. Consuming seasonal foods daily provides natural vitamins and fiber.",
    hi: "ताजे फल और सब्जियां खाएं। प्राकृतिक विटामिन और फाइबर प्राप्त करने के लिए रोजाना मौसमी फल और सब्जियां खाएं।",
    mr: "ताजी फळे आणि भाज्या खा. नैसर्गिक जीवनसत्त्वे मिळवण्यासाठी आणि पचनशक्ती मजबूत ठेवण्यासाठी ताजी फळे व भाज्यांचा आहारात समावेश करा."
  },
  {
    en: "Limit processed sugar and excess salt. This simple habit helps keep your blood pressure and heart in great shape.",
    hi: "प्रसंस्कृत चीनी और अतिरिक्त नमक को सीमित करें। यह आदत आपके रक्तचाप और हृदय को स्वस्थ रखने में मदद करती है।",
    mr: "प्रक्रिया केलेली साखर आणि जास्तीचे मीठ मर्यादित करा. ही सवय तुमचा रक्तदाब आणि हृदय निरोगी ठेवण्यास मदत करते."
  },
  {
    en: "Protect yourself from mosquito-borne illnesses. Avoid stagnant water near home and use screens or repellents.",
    hi: "मच्छर जनित बीमारियों से खुद को बचाएं। घर के पास पानी जमा न होने दें और मच्छरदानी या रिपेलेंट्स का उपयोग करें।",
    mr: "डासांपासून स्वतःचे रक्षण करा. घराभोवती पाणी साचू देऊ नका आणि मच्छरदाणी किंवा डास प्रतिबंधक उत्पादने वापरा."
  }
];

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { profile, t, language } = useApp();

  const handleCardClick = (pageId: string, chatTab?: ChatTab) => {
    if (chatTab) {
      onNavigate(pageId, chatTab);
    } else {
      onNavigate(pageId);
    }
  };

  // Select Tip based on the current day of the year
  const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 1).getTime()) / (1000 * 60 * 60 * 24));
  const tipIndex = Math.abs(dayOfYear) % HEALTH_TIPS.length;
  const currentTip = HEALTH_TIPS[tipIndex];
  const tipContent = currentTip[language] || currentTip['en'];

  const coreCards = [
    {
      id: 'questions',
      title: t('cardQuestionsTitle'),
      desc: t('cardQuestionsDesc'),
      icon: MessageSquare,
      color: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/40 hover:border-emerald-400',
      iconColor: 'bg-emerald-600 text-white',
      badge: '💬 Ask AI'
    },
    {
      id: 'symptoms',
      title: t('cardSymptomsTitle'),
      desc: t('cardSymptomsDesc'),
      icon: AlertTriangle,
      color: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/40 hover:border-amber-400',
      iconColor: 'bg-amber-600 text-white',
      badge: '🤒 Explainer'
    },
    {
      id: 'preventive',
      title: t('cardPreventiveTitle'),
      desc: t('cardPreventiveDesc'),
      icon: ShieldCheck,
      color: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900/40 hover:border-indigo-400',
      iconColor: 'bg-indigo-600 text-white',
      badge: '🛡 Prevent'
    },
    {
      id: 'awareness',
      title: t('cardAwarenessTitle'),
      desc: t('cardAwarenessDesc'),
      icon: BookOpen,
      color: 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-950/20 dark:border-cyan-900/40 hover:border-cyan-400',
      iconColor: 'bg-cyan-600 text-white',
      badge: '📚 Guide'
    }
  ];

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-80px)] pb-16 dark:bg-zinc-950 dark:text-zinc-100">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white py-10 px-4 md:px-8 shadow-inner relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none"></div>
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative">
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-4 text-left"
          >
            <UserAvatar profilePicUrl={profile?.profilePicUrl} fullName={profile?.fullName} className="w-16 h-16 md:w-20 md:h-20 text-xl md:text-2xl border-2 border-white/20 shrink-0 shadow-md" />
            <div>
              <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight">
                {t('welcome')}, {profile?.fullName || 'Friend'}!
              </h1>
              <p className="text-emerald-100 font-bold mt-0.5 text-sm md:text-base">
                What would you like to learn or consult about today?
              </p>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            className="flex gap-2 bg-white/10 py-1.5 px-4 rounded-2xl border border-white/10 backdrop-blur-md"
          >
            <HeartPulse className="w-5 h-5 text-emerald-300 animate-pulse" />
            <span className="font-extrabold text-sm uppercase">Health Tracker Status: Active</span>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-8 space-y-8">
        
        {/* Daily Tip component */}
        <motion.section 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-3xl p-6 shadow-sm dark:from-zinc-900/60 dark:to-zinc-900/60 dark:border-zinc-800 relative overflow-hidden"
        >
          <div className="absolute -right-6 -bottom-6 text-amber-500/10 dark:text-zinc-800 pointer-events-none">
            <Lightbulb className="w-24 h-24" />
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3.5 bg-amber-500 rounded-2xl text-white shrink-0 shadow-md shadow-amber-500/10">
              <Lightbulb className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-extrabold text-amber-900 dark:text-amber-400 flex items-center gap-1.5">
                <span>{t('dailyTipTitle')}</span>
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              </h2>
              <p className="text-amber-800 font-semibold text-sm md:text-base leading-relaxed mt-1 dark:text-amber-300">
                {tipContent}
              </p>
            </div>
          </div>
        </motion.section>

        {/* AI Actions Bento Grid */}
        <section className="space-y-4">
          <h2 className="text-xl md:text-2xl font-black text-gray-900 uppercase tracking-tight px-1 dark:text-white">
            🤖 AI Care Assistance Tabs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coreCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.button
                  key={card.id}
                  id={`dashboard-card-${card.id}`}
                  onClick={() => handleCardClick('chat', card.id as ChatTab)}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  whileHover={{ scale: 1.025, y: -4 }}
                  whileTap={{ scale: 0.985 }}
                  className={`flex flex-col justify-between text-left p-6 rounded-3xl border-2 shadow-sm cursor-pointer transition-all duration-150 ${card.color}`}
                >
                  <div className="space-y-4 w-full">
                    <div className="flex items-center justify-between">
                      <div className={`p-3.5 rounded-2xl shrink-0 shadow-sm ${card.iconColor}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-black px-2.5 py-1 rounded-full bg-white dark:bg-zinc-800 border border-current shadow-sm uppercase shrink-0">
                        {card.badge}
                      </span>
                    </div>
                    
                    <div>
                      <h3 className="font-extrabold text-xl leading-tight text-gray-900 dark:text-white">
                        {card.title}
                      </h3>
                      <p className="text-sm font-semibold mt-1.5 opacity-85 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-end w-full">
                    <div className="p-2 bg-white/80 dark:bg-zinc-800 rounded-xl border border-current/25 shadow-sm active:scale-95">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Profile & Settings Shortcuts Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          
          <motion.button
            id="dashboard-shortcut-profile"
            onClick={() => handleCardClick('profile')}
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.99 }}
            className="flex gap-4 items-center text-left bg-white p-5 rounded-3xl border-2 border-gray-200 hover:border-emerald-400 cursor-pointer shadow-sm transition-all dark:bg-zinc-900 dark:border-zinc-800 dark:hover:border-emerald-500"
          >
            <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 dark:bg-emerald-950/30 shrink-0">
              <UserCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">{t('cardProfileTitle')}</h3>
              <p className="text-xs font-semibold text-gray-500 dark:text-zinc-400 mt-0.5">{t('cardProfileDesc')}</p>
            </div>
          </motion.button>

          <motion.button
            id="dashboard-shortcut-settings"
            onClick={() => handleCardClick('profile')} // merged for efficiency or directed to profile page, which houses Language & API key settings too!
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.99 }}
            className="flex gap-4 items-center text-left bg-white p-5 rounded-3xl border-2 border-gray-200 hover:border-teal-400 cursor-pointer shadow-sm transition-all dark:bg-zinc-900 dark:border-zinc-800 dark:hover:border-teal-500"
          >
            <div className="p-3 bg-teal-50 rounded-2xl text-teal-600 dark:bg-teal-950/30 shrink-0">
              <Settings className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">{t('cardSettingsTitle')}</h3>
              <p className="text-xs font-semibold text-gray-500 dark:text-zinc-400 mt-0.5">{t('cardSettingsDesc')}</p>
            </div>
          </motion.button>

        </section>

        <MedicalDisclaimer />

      </div>
    </div>
  );
}
