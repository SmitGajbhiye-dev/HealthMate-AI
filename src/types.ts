export type Language = 'en' | 'hi' | 'mr';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  age?: string;
  gender?: string;
  bloodGroup?: string;
  height?: string;
  weight?: string;
  medicalConditions?: string;
  allergies?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  customGeminiApiKey?: string;
  profilePicUrl?: string;
  preferredLanguage: Language;
  createdAt?: string;
}

export type ChatTab = 'questions' | 'symptoms' | 'preventive' | 'awareness';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isEmergency?: boolean;
}

export interface ChatSession {
  id: string;
  userId: string;
  tab: ChatTab;
  messages: ChatMessage[];
  updatedAt: number;
}

export interface TranslationSet {
  // Navigation & General
  brand: string;
  home: string;
  dashboard: string;
  chat: string;
  profile: string;
  settings: string;
  login: string;
  register: string;
  logout: string;
  emergency: string;
  emergencyHelp: string;
  back: string;
  save: string;
  updating: string;
  copied: string;
  copy: string;
  listen: string;
  stopListen: string;
  voiceInput: string;
  voiceListening: string;
  voiceError: string;
  
  // Home Page
  heroTitle: string;
  heroSubtitle: string;
  getStarted: string;
  aboutTitle: string;
  aboutDesc: string;
  featuresTitle: string;
  feature1Title: string;
  feature1Desc: string;
  feature2Title: string;
  feature2Desc: string;
  feature3Title: string;
  feature3Desc: string;
  feature4Title: string;
  feature4Desc: string;
  howItWorksTitle: string;
  howItWorksStep1: string;
  howItWorksStep1Desc: string;
  howItWorksStep2: string;
  howItWorksStep2Desc: string;
  howItWorksStep3: string;
  howItWorksStep3Desc: string;
  
  // Disclaimer & Emergency
  disclaimerTitle: string;
  disclaimerText: string;
  emergencyTitle: string;
  emergencyText: string;
  emergencyAlertTitle: string;
  emergencyAlertText: string;
  
  // Auth Page
  authTitleLogin: string;
  authTitleRegister: string;
  authEmail: string;
  authPassword: string;
  authFullName: string;
  authNoAccount: string;
  authHaveAccount: string;
  authSuccessLogin: string;
  authSuccessRegister: string;
  
  // Dashboard
  welcome: string;
  dailyTipTitle: string;
  dailyTipContent: string;
  cardQuestionsTitle: string;
  cardQuestionsDesc: string;
  cardSymptomsTitle: string;
  cardSymptomsDesc: string;
  cardPreventiveTitle: string;
  cardPreventiveDesc: string;
  cardAwarenessTitle: string;
  cardAwarenessDesc: string;
  cardInsightsTitle: string;
  cardInsightsDesc: string;
  cardProfileTitle: string;
  cardProfileDesc: string;
  cardSettingsTitle: string;
  cardSettingsDesc: string;
  
  // Profile & Settings
  personalDetails: string;
  age: string;
  gender: string;
  bloodGroup: string;
  height: string;
  weight: string;
  medicalConditions: string;
  allergies: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  geminiKeyTitle: string;
  geminiKeyDesc: string;
  preferredLanguageLabel: string;
  
  // Chat Tabs
  tabQuestions: string;
  tabSymptoms: string;
  tabPreventive: string;
  tabAwareness: string;
  tabInsights: string;
  
  // Chat Placeholders / UI
  chatInputPlaceholder: string;
  chatSend: string;
  suggestedQuestions: string;
  thinking: string;
  clearChat: string;
}
