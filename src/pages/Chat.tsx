import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { ChatTab, ChatMessage } from '../types';
import { formatAIResponse } from '../utils/textFormatter';
import { EmergencyAlertCard } from '../components/EmergencyAlert';
import UserAvatar from '../components/UserAvatar';
import { 
  MessageSquare, AlertTriangle, ShieldCheck, BookOpen, FileText, 
  Mic, MicOff, Send, Volume2, VolumeX, Copy, Check, Trash2, HelpCircle, HeartPulse
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatProps {
  initialTab?: ChatTab;
}

export default function Chat({ initialTab = 'questions' }: ChatProps) {
  const { language, profile, updateProfile, t } = useApp();
  
  // Current active chat tab
  const [activeTab, setActiveTab] = useState<ChatTab>(initialTab);
  
  // Separate conversation history in memory for each tab
  const [histories, setHistories] = useState<Record<ChatTab, ChatMessage[]>>({
    questions: [],
    symptoms: [],
    preventive: [],
    awareness: []
  });

  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  
  // Track clipboard copy state per message ID
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Track TTS speaking state
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  
  // Trigger emergency mode if any message detects an emergency
  const [emergencyTriggered, setEmergencyTriggered] = useState(false);

  // Custom API key popup state
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize Web Speech Synthesis
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      synthRef.current = window.speechSynthesis;
    }
    
    // Stop speaking on page unload or change
    return () => {
      stopSpeaking();
    };
  }, []);

  // Sync to initialTab if navigated from Dashboard
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Scroll to bottom when messages or loading state changes
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [histories, activeTab, loading]);

  const activeMessages = histories[activeTab];

  // Stop current speech synthesis
  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setSpeakingId(null);
  };

  // Speaks response aloud with local accent
  const speakResponse = (messageId: string, text: string) => {
    if (!synthRef.current) return;

    if (speakingId === messageId) {
      stopSpeaking();
      return;
    }

    // Stop previous utterance
    synthRef.current.cancel();

    // Remove emoji symbols and markdown characters to speak cleanly
    const cleanText = text
      .replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '')
      .replace(/[*#_`~]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Determine language and apply Indian localized accent for perfect readability
    if (language === 'hi') {
      utterance.lang = 'hi-IN';
    } else if (language === 'mr') {
      utterance.lang = 'mr-IN';
    } else {
      utterance.lang = 'en-IN'; // Indian English
    }

    utterance.onend = () => {
      setSpeakingId(null);
    };

    utterance.onerror = () => {
      setSpeakingId(null);
    };

    utteranceRef.current = utterance;
    setSpeakingId(messageId);
    synthRef.current.speak(utterance);
  };

  // Copy reply to clipboard
  const copyToClipboard = (messageId: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(messageId);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  // Clear chat conversation
  const clearChat = () => {
    stopSpeaking();
    setHistories(prev => ({
      ...prev,
      [activeTab]: []
    }));
    setEmergencyTriggered(false);
  };

  // Speech Recognition (Voice Input)
  const toggleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice typing is not supported on this browser. Please try Google Chrome.");
      return;
    }

    if (voiceActive) {
      setVoiceActive(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setVoiceActive(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputText(prev => prev + (prev ? ' ' : '') + transcript);
    };

    recognition.onerror = (err: any) => {
      console.error('Speech recognition error:', err);
      alert(t('voiceError'));
    };

    recognition.onend = () => {
      setVoiceActive(false);
    };

    recognition.start();
  };

  // Checks if custom Gemini API key is available before sending messages
  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = (textToSend || inputText).trim();
    if (!messageContent || loading) return;

    if (!profile?.customGeminiApiKey) {
      setPendingMessage(messageContent);
      setApiKeyInput('');
      setShowApiKeyModal(true);
      return;
    }

    setInputText('');
    await executeSendMessage(messageContent, profile.customGeminiApiKey);
  };



  // Perform the actual message dispatching and response handling
  const executeSendMessage = async (messageContent: string, keyToUse: string) => {
    stopSpeaking();

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: messageContent,
      timestamp: Date.now()
    };

    // Update conversation state with user input immediately
    setHistories(prev => ({
      ...prev,
      [activeTab]: [...prev[activeTab], userMessage]
    }));

    setLoading(true);

    try {
      const currentHistory = [...activeMessages, userMessage];

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: currentHistory.map(msg => ({ role: msg.role, content: msg.content })),
          language: language,
          tab: activeTab,
          customApiKey: keyToUse
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server error occurred');
      }

      const data = await response.json();

      const modelMessage: ChatMessage = {
        id: `msg-${Date.now()}-model`,
        role: 'model',
        content: data.content,
        timestamp: Date.now(),
        isEmergency: data.isEmergency
      };

      setHistories(prev => ({
        ...prev,
        [activeTab]: [...prev[activeTab], modelMessage]
      }));

      if (data.isEmergency) {
        setEmergencyTriggered(true);
      }

    } catch (err: any) {
      console.error('Chat error:', err);
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        role: 'model',
        content: `⚠️ Error: ${err.message || 'Connection failed. Please verify your connection or Gemini API key.'}`,
        timestamp: Date.now()
      };
      setHistories(prev => ({
        ...prev,
        [activeTab]: [...prev[activeTab], errorMessage]
      }));
    } finally {
      setLoading(false);
    }
  };

  // Click suggestions
  const handleSuggestionClick = (query: string) => {
    handleSendMessage(query);
  };

  // Get localized suggestions based on the active tab
  const getSuggestions = () => {
    const data: Record<ChatTab, Record<string, { en: string; hi: string; mr: string }[]>> = {
      questions: {
        chips: [
          { en: 'What is Diabetes?', hi: 'मधुमेह (शुगर) क्या है?', mr: 'मधुमेह (डायबिटीज) म्हणजे काय?' },
          { en: 'Why do we get headaches?', hi: 'सिरदर्द क्यों होता है?', mr: 'डोकेदुखी का होते?' },
          { en: 'Explain Vitamin D deficiency', hi: 'विटामिन डी की कमी क्या है?', mr: 'व्हिटॅमिन डी ची कमतरता म्हणजे काय?' },
          { en: 'Causes of fever', hi: 'बुखार होने के मुख्य कारण', mr: 'ताप येण्याची मुख्य कारणे' }
        ]
      },
      symptoms: {
        chips: [
          { en: 'I have fever and headache', hi: 'मुझे बुखार और सिरदर्द है', mr: 'मला ताप आणि डोकेदुखी आहे' },
          { en: 'I have a sore throat', hi: 'मेरे गले में खराश है', mr: 'माझ्या घशात खवखव होत आहे' },
          { en: 'Explain cough & body pain', hi: 'खांसी और बदन दर्द की जानकारी', mr: 'खोकला आणि बदनदुखीचे कारण' }
        ]
      },
      preventive: {
        chips: [
          { en: 'How to improve immunity?', hi: 'रोग प्रतिरोधक क्षमता कैसे बढ़ाएं?', mr: 'रोगप्रतिकारशक्ती कशी वाढवायची?' },
          { en: 'Prevent dehydration tips', hi: 'पानी की कमी से बचने के उपाय', mr: 'डिहायड्रेशनपासून कसे वाचावे?' },
          { en: 'Tips for healthy eating', hi: 'स्वस्थ खान-पान के उपाय', mr: 'निरोगी आहाराच्या टिप्स' }
        ]
      },
      awareness: {
        chips: [
          { en: 'Dengue prevention', hi: 'डेंगू से बचाव के उपाय', mr: 'डेंग्यूपासून बचावाचे उपाय' },
          { en: 'High Blood Pressure guide', hi: 'उच्च रक्तचाप (बीपी) की जानकारी', mr: 'उच्च रक्तदाब (बीपी) मार्गदर्शन' },
          { en: 'Malaria symptoms', hi: 'मलेरिया के मुख्य लक्षण', mr: 'मलेरियाची मुख्य लक्षणे' }
        ]
      }
    };

    return data[activeTab]?.chips.map(item => item[language] || item['en']) || [];
  };

  const tabsInfo = [
    { id: 'questions', label: t('tabQuestions'), icon: MessageSquare, bg: 'hover:bg-emerald-50 active:bg-emerald-100', activeBg: 'bg-emerald-600 text-white' },
    { id: 'symptoms', label: t('tabSymptoms'), icon: AlertTriangle, bg: 'hover:bg-amber-50 active:bg-amber-100', activeBg: 'bg-amber-600 text-white' },
    { id: 'preventive', label: t('tabPreventive'), icon: ShieldCheck, bg: 'hover:bg-indigo-50 active:bg-indigo-100', activeBg: 'bg-indigo-600 text-white' },
    { id: 'awareness', label: t('tabAwareness'), icon: BookOpen, bg: 'hover:bg-cyan-50 active:bg-cyan-100', activeBg: 'bg-cyan-600 text-white' },
  ];

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-80px)] flex flex-col dark:bg-zinc-950">
      
      {/* 4-Tabs Navigation Bar - Compact and optimized for touch */}
      <div className="bg-white border-b border-gray-200 sticky top-20 z-20 shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-2 md:px-4">
          <div className="flex overflow-x-auto no-scrollbar py-2.5 gap-1.5 md:gap-3 scroll-smooth">
            {tabsInfo.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`chat-tab-btn-${tab.id}`}
                  onClick={() => {
                    setActiveTab(tab.id as ChatTab);
                    stopSpeaking();
                  }}
                  className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-sm md:text-base shrink-0 transition-all duration-150 cursor-pointer ${
                    isActive ? tab.activeBg : `text-gray-700 dark:text-zinc-300 ${tab.bg}`
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Chat Workspace Grid */}
      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto p-4 md:p-6 space-y-4">
        
        {/* Missing API Key Banner */}
        {profile && !profile.customGeminiApiKey && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl text-xs md:text-sm font-semibold flex items-center justify-between gap-3 dark:bg-amber-950/10 dark:border-amber-900/40 dark:text-amber-400 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-base select-none">🔑</span>
              <span>
                To consult with the AI, please add your personal free Gemini API Key.
              </span>
            </div>
            <button
              id="chat-banner-setup-btn"
              type="button"
              onClick={() => {
                setApiKeyInput('');
                setShowApiKeyModal(true);
              }}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs shrink-0 cursor-pointer transition-colors"
            >
              Add Key
            </button>
          </div>
        )}

        {/* Active Emergency Alert Trigger */}
        {emergencyTriggered && <EmergencyAlertCard />}

        {/* Message Log Container */}
        <div className="flex-1 min-h-[400px] bg-white rounded-3xl border-2 border-gray-200 p-4 md:p-6 shadow-inner overflow-y-auto space-y-5 dark:bg-zinc-900 dark:border-zinc-800">
          {activeMessages.length === 0 ? (
            /* Onboarding On-screen Guideline Box */
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="h-full flex flex-col items-center justify-center text-center p-6 space-y-6 max-w-xl mx-auto my-auto py-12"
            >
              <div className="bg-emerald-50 text-emerald-600 p-5 rounded-full dark:bg-emerald-950/40">
                <HeartPulse className="w-12 h-12 animate-pulse" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-black text-gray-900 uppercase tracking-tight dark:text-white">
                  {t(`card${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}Title` as any)}
                </h3>
                <p className="text-gray-500 font-semibold text-sm md:text-base dark:text-zinc-400">
                  {t(`card${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}Desc` as any)}
                </p>
              </div>

              {/* Suggested Topics Grid */}
              <div className="w-full pt-4 space-y-3">
                <span className="text-xs font-black tracking-widest text-gray-400 uppercase flex items-center justify-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-emerald-500" />
                  {t('suggestedQuestions')}
                </span>
                <div className="flex flex-col gap-2">
                  {getSuggestions().map((suggestion, idx) => (
                    <motion.button
                      key={idx}
                      id={`suggest-btn-${idx}`}
                      onClick={() => handleSuggestionClick(suggestion)}
                      whileHover={{ scale: 1.015, y: -1 }}
                      whileTap={{ scale: 0.985 }}
                      className="px-4 py-3 bg-gray-50 hover:bg-emerald-50 hover:text-emerald-900 hover:border-emerald-300 border-2 border-gray-200 rounded-2xl text-sm md:text-base font-black text-gray-700 transition-all text-center cursor-pointer dark:bg-zinc-800 dark:border-zinc-750 dark:text-zinc-250 dark:hover:bg-emerald-950/20 dark:hover:text-emerald-400 dark:hover:border-emerald-900 min-h-[44px]"
                    >
                      {suggestion}
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>

          ) : (
            
            /* Messages list log */
            <div className="space-y-5">
              <AnimatePresence initial={false}>
                {activeMessages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse items-start' : 'mr-auto flex-row items-start'}`}
                    >
                      {/* Avatar */}
                      {isUser ? (
                        <UserAvatar profilePicUrl={profile?.profilePicUrl} fullName={profile?.fullName} className="w-8 h-8 md:w-9 md:h-9 text-[10px] shrink-0 border-none shadow-none" />
                      ) : (
                        <div className={`w-8 h-8 md:w-9 md:h-9 rounded-full shrink-0 flex items-center justify-center text-lg select-none ${msg.isEmergency ? 'bg-gradient-to-br from-red-400 to-rose-600 shadow-sm border border-white dark:border-zinc-800' : 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-sm border border-white dark:border-zinc-800'}`}>
                          {msg.isEmergency ? '🚨' : '🤖'}
                        </div>
                      )}

                      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                        {/* Message Bubble */}
                        <div
                          className={`p-4 md:p-5 rounded-3xl border-2 text-base md:text-lg font-semibold shadow-sm leading-relaxed ${
                            isUser
                              ? 'bg-emerald-600 text-white border-emerald-700 rounded-tr-none'
                              : msg.isEmergency
                              ? 'bg-red-50 text-red-900 border-red-500 rounded-tl-none dark:bg-red-950/20 dark:text-red-300'
                              : 'bg-gray-50 text-gray-900 border-gray-200 rounded-tl-none dark:bg-zinc-800 dark:text-white dark:border-zinc-700'
                          }`}
                        >
                          {isUser ? (
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                          ) : (
                            formatAIResponse(msg.content)
                          )}
                        </div>

                        {/* Helper actions for AI replies */}
                        {!isUser && (
                          <div className="flex items-center gap-2.5 mt-1.5 px-2">
                            {/* Read Aloud Button */}
                            <button
                              onClick={() => speakResponse(msg.id, msg.content)}
                              className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-xs font-black uppercase transition-all border cursor-pointer ${
                                speakingId === msg.id
                                  ? 'bg-red-100 text-red-700 border-red-200 animate-pulse'
                                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600 border-gray-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700 dark:hover:bg-zinc-700'
                              }`}
                            >
                              {speakingId === msg.id ? (
                                <>
                                  <VolumeX className="w-3.5 h-3.5" />
                                  <span>{t('stopListen')}</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5" />
                                  <span>{t('listen')}</span>
                                </>
                              )}
                            </button>

                            {/* Copy Response Button */}
                            <button
                              onClick={() => copyToClipboard(msg.id, msg.content)}
                              className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-xs font-black bg-gray-100 hover:bg-gray-200 text-gray-600 border border-gray-200 uppercase transition-all dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700 dark:hover:bg-zinc-700 cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-emerald-600 font-black">{t('copied')}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>{t('copy')}</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Thinking loader animation */}
              {loading && (
                <div className="flex flex-col items-start max-w-[85%] mr-auto">
                  <div className="bg-gray-50 border-2 border-gray-200 rounded-3xl rounded-tl-none p-4 shadow-sm dark:bg-zinc-800 dark:border-zinc-700">
                    <div className="flex items-center gap-3">
                      {/* CSS Pulse circles */}
                      <div className="flex gap-1.5 items-center py-2 px-1">
                        <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full animate-bounce"></span>
                        <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      </div>
                      <span className="text-sm font-black text-emerald-800 uppercase dark:text-emerald-400">
                        {t('thinking')}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatBottomRef} />
            </div>
          )}
        </div>

        {/* Action Controls Footer (Clear Chat & Voice Indicator) */}
        <div className="flex items-center justify-between px-1">
          {activeMessages.length > 0 && (
            <button
              id="clear-chat-btn"
              onClick={clearChat}
              className="flex items-center gap-1.5 py-2 px-4 rounded-xl text-sm font-extrabold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 transition-all border border-transparent hover:border-red-100 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t('clearChat')}</span>
            </button>
          )}

          {voiceActive && (
            <div className="ml-auto flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-2xl animate-pulse text-emerald-800 font-extrabold text-sm dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-400">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span>{t('voiceListening')}</span>
            </div>
          )}
        </div>

        {/* Standard Message Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-end gap-3 bg-white p-2.5 rounded-3xl border-2 border-gray-200 shadow-md dark:bg-zinc-900 dark:border-zinc-800"
        >
          {/* Voice Input STT Toggle */}
          <button
            id="voice-stt-toggle"
            type="button"
            onClick={toggleVoiceInput}
            className={`p-4 rounded-2xl shrink-0 transition-all cursor-pointer ${
              voiceActive
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400'
            }`}
            title={t('voiceInput')}
            disabled={emergencyTriggered}
          >
            {voiceActive ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {/* Large text input */}
          <textarea
            id="chat-text-input"
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder={t('chatInputPlaceholder')}
            className="flex-1 px-2.5 py-3 resize-none outline-none font-bold text-gray-900 text-base md:text-lg placeholder-gray-400 max-h-24 dark:text-white dark:placeholder-zinc-500"
            disabled={loading || emergencyTriggered}
          />

          {/* Send Action */}
          <button
            id="chat-send-btn"
            type="submit"
            disabled={loading || !inputText.trim() || emergencyTriggered}
            className="p-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black rounded-2xl shadow-md transition-all disabled:opacity-35 disabled:hover:bg-emerald-600 shrink-0 cursor-pointer"
          >
            <Send className="w-6 h-6" />
          </button>
        </form>

      </div>

      {/* Gemini API Key Entry Popup Modal */}
      {showApiKeyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-emerald-100 dark:border-zinc-800 p-6 max-w-md w-full shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center gap-3 border-b border-gray-100 dark:border-zinc-800 pb-4">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-xl dark:bg-amber-950/40">
                <HeartPulse className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-gray-900 dark:text-white uppercase tracking-tight">
                  🔑 Gemini Key Setup
                </h3>
                <p className="text-xs text-gray-500 dark:text-zinc-400 font-semibold">
                  Required to communicate with HealthMate AI
                </p>
              </div>
            </div>

            <p className="text-xs text-gray-650 dark:text-zinc-350 leading-relaxed font-medium">
              To consult with our medical AI, please paste your personal **Gemini API Key**.
              This allows unlimited, secure, and completely free health analysis.
            </p>

            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/30">
              <p className="text-[11px] font-bold text-emerald-800 dark:text-emerald-400 leading-normal">
                💡 <b>How to get a free key:</b> Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline hover:text-emerald-900 dark:hover:text-emerald-300">Google AI Studio</a>, click "Create API Key", and copy the key here.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!apiKeyInput.trim()) return;
                setSavingKey(true);
                try {
                  await updateProfile({ customGeminiApiKey: apiKeyInput.trim() });
                  setShowApiKeyModal(false);
                  if (pendingMessage) {
                    if (pendingMessage === '__GENERATE_HEALTH_SUMMARY__') {
                      await executeGenerateSummary(apiKeyInput.trim());
                    } else {
                      await executeSendMessage(pendingMessage, apiKeyInput.trim());
                    }
                    setPendingMessage(null);
                  }
                } catch (err) {
                  console.error(err);
                  alert("Failed to save API Key. Please try again.");
                } finally {
                  setSavingKey(false);
                }
              }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                  Paste your Gemini API Key
                </label>
                <input
                  id="modal-gemini-key-input"
                  type="password"
                  placeholder="AIzaSy..."
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                  required
                  autoFocus
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  id="modal-cancel-btn"
                  type="button"
                  onClick={() => {
                    setShowApiKeyModal(false);
                    setPendingMessage(null);
                  }}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-700 font-bold text-sm rounded-xl transition-all cursor-pointer dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                  Cancel
                </button>
                <button
                  id="modal-save-btn"
                  type="submit"
                  disabled={savingKey || !apiKeyInput.trim()}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm rounded-xl shadow-md transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>{savingKey ? "Saving..." : "Save & Send"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
