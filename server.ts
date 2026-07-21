import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// List of emergency keywords across English, Hindi, and Marathi
const EMERGENCY_KEYWORDS = [
  // English
  'chest pain', 'chest pressure', 'heart attack', 'breathing problem', 'difficulty breathing', 
  'shortness of breath', 'choking', 'stroke symptoms', 'stroke', 'heavy bleeding', 'bleeding a lot', 
  'bleeding heavily', 'loss of consciousness', 'unconscious', 'fainted', 'passed out', 
  'suicidal thoughts', 'suicide', 'kill myself', 'end my life', 'ending my life',
  // Hindi
  'छाती में दर्द', 'सीने में दर्द', 'सांस लेने में तकलीफ', 'सांस फूलना', 'दम घुटना', 
  'लकवा', 'स्ट्रोक', 'बहुत खून बहना', 'अत्यधिक रक्तस्राव', 'बेहोश', 'बेहोशी', 'अचेत', 
  'आत्महत्या', 'खुदकुशी', 'जान देने', 'अपनी जान',
  // Marathi
  'छातीत दुखणे', 'श्वास घेण्यास त्रास', 'श्वास गुदमरणे', 'दम लागणे', 'दम लागणे', 
  'अर्धांगवायू', 'स्ट्रोक', 'खूप रक्तस्त्राव', 'बेहोश', 'बेशुद्ध', 'आत्महत्या', 'जीव देणे', 'स्वतःला इजा'
];

function detectEmergency(text: string): boolean {
  if (!text) return false;
  const lowerText = text.toLowerCase().trim();
  return EMERGENCY_KEYWORDS.some(keyword => lowerText.includes(keyword.toLowerCase()));
}

// REST API for GenAI Chat Proxy
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages, language, tab, customApiKey } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const latestUserMessage = messages[messages.length - 1]?.content || '';

    // 1. Instant AI Emergency Detection
    if (detectEmergency(latestUserMessage)) {
      return res.json({
        content: `🚨 MEDICAL EMERGENCY DETECTED

Please seek immediate medical care.
Call 112 or 108 immediately.
Go to the nearest hospital immediately.`,
        isEmergency: true
      });
    }

    // 2. Select API Key (User custom key or default server key)
    const apiKey = customApiKey || process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return res.status(400).json({ 
        error: 'Gemini API Key is missing. Please add a valid API key in Settings or contact support.' 
      });
    }

    // Initialize Google GenAI SDK
    const ai = new GoogleGenAI({ apiKey });

    // Define System Instructions & Context based on chosen language and chat tab
    const langInstructions: Record<string, string> = {
      en: 'You must respond ONLY in English. Use simple, direct, supportive language suitable for elderly or low-literacy users.',
      hi: 'आपको केवल हिन्दी भाषा में उत्तर देना होगा। बुजुर्गों या कम पढ़े-लिखे उपयोगकर्ताओं के लिए सरल, स्पष्ट, मददगार और ज़ोरदार शब्दों का उपयोग करें।',
      mr: 'तुम्हाला फक्त मराठी भाषेतच उत्तर द्यावे लागेल. वृद्ध किंवा कमी शिकलेल्या लोकांसाठी सोपी, स्पष्ट, उपयुक्त आणि मोठ्या अक्षरांसारखी थेट भाषा वापरा.'
    };

    const tabInstructions: Record<string, string> = {
      questions: 'Act as an educational health advisor. Answer general health questions (such as "What is diabetes?" or "Why do we get headaches?") clearly. Break down complex medical terms into simple analogies. Provide nutrition, vitamin, and general wellness tips.',
      symptoms: 'Act as a sympathetic symptom explainer. Explain possible general non-severe reasons. Strictly avoid definitive diagnosis—never say "You have X". Give safe home-care tips (e.g., rest, hydration). Clearly list warning signs and recommend when to visit a qualified doctor. Emphasize that you are an AI, not a doctor.',
      preventive: 'Act as a preventive healthcare advisor. Suggest preventive measures like immunizations, routine checkups, nutrition, sleep hygiene, proper hydration, and safe habits to prevent mosquito-borne or water-borne illnesses.',
      awareness: 'Act as a local community health awareness guide. Focus on educating users about common illnesses (like Dengue, Malaria, Hypertension, Asthma, Tuberculosis). Explain their common causes, symptoms, risk factors, and proven prevention methods simply.'
    };

    const chosenLang = language || 'en';
    const chosenTab = tab || 'questions';

    const systemInstruction = `
You are HealthMate AI, a compassionate multilingual health awareness AI assistant.
Your goal is to educate, raise awareness, and support general health wellness.

CRITICAL INSTRUCTIONS:
1. ${langInstructions[chosenLang]} You MUST write your entire response ONLY in that chosen language. Under no circumstances should you respond in English if the chosen language is Hindi (Hindi/हिन्दी) or Marathi (Marathi/मराठी), except for universally understood medical words (e.g., "Vitamin", "Diabetes").
2. ${tabInstructions[chosenTab]}
3. MEDICAL DISCLAIMER: At the very end of your response, you MUST append a small standard disclaimer line in the selected language.
   - English: "Disclaimer: Educational content only. Consult a doctor for any medical decisions."
   - Hindi: "अस्वीकरण: केवल शैक्षिक जानकारी। किसी भी चिकित्सा निर्णय के लिए डॉक्टर से सलाह लें।"
   - Marathi: "अस्वीकरण: केवळ शैक्षणिक माहिती. कोणत्याही वैद्यकीय निर्णयासाठी डॉक्टरांचा सल्ला घ्या."
4. STRICTLY NEVER DIAGNOSE: Never use terms like "I diagnose you with..." or "You definitely have...". Suggest common possibilities and safe supportive actions.
5. FORMATTING: Use generous spacing, short paragraphs, and simple bullet points so that it is readable for senior citizens and users with limited mobile experience. Keep it visually structured.
6. CONVERSATION CONTEXT & MEMORY: You have access to the full conversation history within this tab. Use it to maintain context and continuity. For instance, if the user says "Now I also have a cough" after mentioning a fever, understand the cough in relation to the previously mentioned fever. Always tie symptoms and questions together dynamically.
`;

    // Map conversation history to GenAI SDK format
    // GoogleGenAI SDK expects { role: 'user'|'model', parts: [{ text: string }] }
    const contents = messages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    // Trigger generateContent using gemini-3.5-flash
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.3,
        maxOutputTokens: 1000,
      }
    });

    const aiContent = response.text || '';

    // Re-check output for any potential emergency wording in the AI text just in case, though unlikely
    const hasEmergency = detectEmergency(aiContent);

    return res.json({
      content: aiContent,
      isEmergency: hasEmergency
    });

  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return res.status(500).json({ 
      error: error?.message || 'Failed to process AI request. Please verify your connection or API key.' 
    });
  }
});

// Configure Vite or Serve static assets
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware integrated.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production build assets.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
