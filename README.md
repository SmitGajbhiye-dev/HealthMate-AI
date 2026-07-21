# 🩺 HealthMate AI — Multilingual Health Assistant

> 🌐 **Live Production Link:** [health-mate-ai-lilac.vercel.app](https://health-mate-ai-lilac.vercel.app)

HealthMate AI is a highly responsive, full-stack personal healthcare assistant designed with extreme focus on accessibility, readability, and regional localization. Specially engineered for rural, elderly, and first-time smartphone users, it supports **English, हिन्दी (Hindi), and मराठी (Marathi)**.

With its bold typography, hand-held micro-interactions, voice controls, and emergency alerts, HealthMate AI bridges the gap between complex medical information and localized user understanding.

---

## 🚀 Live Demo & Quick Test User

To make auditing and exploration frictionless, HealthMate AI has a **Self-Seeding Quick Demo Engine** pre-programmed into the login interface. 

### 👤 Test User Credentials
*   **Email:** `rahul.sharma.demo@gmail.com`
*   **Password:** `HealthMate@123`

### 📋 Seeded Profile Details
*   **Full Name:** Rahul Sharma
*   **Age / Gender:** 32 / Male
*   **Blood Group:** B+
*   **Height / Weight:** 175 cm / 72 kg
*   **Known Allergies:** Dust Allergy
*   **Existing Medical Conditions:** Mild Asthma (दमा)
*   **Emergency Contact:** Priya Sharma (+91 9876543210)
*   **Preferred Language:** English
*   **Profile Picture:** Active Athlete Preset (🏃)

> **⚡ Frictionless Testing:** You can click the **"Instant Demo Login"** button on the Login page. If the user does not exist in the database, the applet will automatically register and seed Rahul's entire health profile securely into Google Cloud Firestore in real-time.

---

## 🌟 Core Features

### 1. 🌐 Multilingual Accessibility
*   Full instant localization of all menus, cards, placeholders, and alerts.
*   One-tap language switcher (**English**, **हिन्दी**, **मराठी**) located at the top of every page.
*   Uses highly legible, bold typography scaled specifically for elder care and low-vision accessibility.

### 2. 💬 Specialized AI Consulting Tabs
AI chats are logically compartmentalized to minimize cognitive load:
*   **Ask Health Questions (💬):** Query general information about fever, remedies, cold, medicines, or healthy life habits.
*   **Explain Symptoms (🤒):** Input symptoms to receive safe, medical-disclaimer-backed home care steps and warning indicators.
*   **Suggest Preventive Care (🛡️):** Learn about immunity, hygiene, disease vectors, and vaccine guidelines.
*   **Health Awareness (📚):** Regional-focused modules explaining local common diseases like Dengue, Malaria, and Hypertension.
*   **AI Health Report (🧠):** Generate a structured daily health insight card compiling recent symptom concerns, active warnings, and general summaries.

### 3. 🎙️ High-Fidelity Audio Controls
*   **Voice Input (🎤):** Real-time speech-to-text recognition allows users to dictate queries hands-free, assisting illiterate or elderly individuals.
*   **Read Aloud (🔊):** Real-time, localized text-to-speech rendering of any AI reply in the user's selected language.

### 4. 🚨 Proactive Emergency Engine
*   Intelligently scans inputs for critical symptoms (e.g., chest pain, difficulty breathing, stroke, extreme blood loss).
*   Triggers loud red alert visual warnings with direct indicators to dial national helplines (`112` / `108`).
*   Immediately shows stored emergency contacts and triggers local alert components.

### 5. 🛡️ Patient Profile & Custom Avatars
*   Robust profile form tracking essential clinical stats (Age, Gender, Weight, Height, Blood Group, Allergies, Illnesses).
*   Custom avatar selector supporting 8+ healthy lifestyle presets or custom base64 image cropping upload directly to Google Firestore.
*   Ability to configure a custom Gemini API key for dedicated rate-limiting bypasses.

---

## 🛠️ Technology Stack & Architecture

HealthMate AI is designed with a premium full-stack architecture to hide critical API keys and guarantee database security.

*   **Frontend:** React 18 with Vite and TypeScript.
*   **Styling:** Tailwind CSS with fluid, responsive bento layouts.
*   **Animations:** Framer Motion for modern, organic visual rhythm.
*   **Icons:** Lucide React icons.
*   **Database:** Google Cloud Firestore (highly persistent, secure user-authored content).
*   **Authentication:** Firebase Auth (Secure register, login, and password management).
*   **Backend Server:** Express + Vite Middleware (`server.ts`) hosting custom backend routes and proxying Gemini queries securely.
*   **AI Engine:** Google Gemini Pro (`models/gemini-1.5-flash` optimized for instant responses).

---

## 📂 Project Structure

```bash
/
├── server.ts                  # Full-stack Express server with Vite middleware
├── firebase-blueprint.json    # Firestore database schema definitions
├── firestore.rules            # Secure Firestore read/write validation rules
├── package.json               # Backend & Frontend dependencies
├── src/
│   ├── App.tsx                # Client-side router & navigation manager
│   ├── main.tsx               # Main DOM entrypoint
│   ├── firebase.ts            # Firebase Client SDK initializer
│   ├── index.css              # Global Tailwind configuration & fonts
│   ├── translations.ts        # Multilingual translation dictionaries (EN/HI/MR)
│   ├── types.ts               # Shared TypeScript models and interfaces
│   ├── components/
│   │   ├── EmergencyAlert.tsx     # Emergency red alert overlays & banners
│   │   ├── LanguageSelector.tsx   # Dropdown translation button
│   │   ├── MedicalDisclaimer.tsx  # Legal safety banner component
│   │   ├── Navbar.tsx             # Main desktop/mobile navigation bar
│   │   └── UserAvatar.tsx         # Unified profile picture & preset generator
│   ├── pages/
│   │   ├── Auth.tsx               # Sign in, Sign up, & Autofill demo panel
│   │   ├── Chat.tsx               # Specialized tabbed AI consult engine
│   │   ├── Dashboard.tsx          # User-centric entry widgets & health tip card
│   │   ├── Home.tsx               # Public landing page with features list
│   │   └── Profile.tsx            # Full health record form & custom avatars
│   └── utils/
│       └── textFormatter.tsx      # Custom medical text markdown parser
```

---

## ⚙️ Local Development Setup

To run HealthMate AI on your local computer, follow these simple steps:

### 1. Prerequisites
Ensure you have **Node.js** (v18+) and **npm** installed.

### 2. Configure Environment Variables
Create a `.env` file in the root directory and specify your Gemini API Key and Firebase configurations:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run the Development Server
This boots up the custom full-stack Express server proxying the Vite client:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 5. Production Build
To bundle the frontend assets and compile the server for production deployment:
```bash
npm run build
npm run start
```

---

## ⚕️ Legal & Medical Safety
HealthMate AI features strict, unavoidable **Medical Disclaimers** in compliance with healthcare app best practices. It explicitly states that all information is for health-awareness purposes and is not a substitute for a qualified doctor's diagnosis.
