import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "healthmate-ai-d0598",
  appId: "1:536893604587:web:dd59151c23e4f3ef43b4ae",
  apiKey: "AIzaSyA4dfwJZRY4nHT4b3Omy0cA80HjS2jND-I",
  authDomain: "healthmate-ai-d0598.firebaseapp.com",
  databaseId: "ai-studio-healthmateai-1bb6cf4c-27c7-43df-aa5f-3a963d7613ca",
  storageBucket: "healthmate-ai-d0598.firebasestorage.app",
  messagingSenderId: "536893604587"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore with specific database ID
export const db = getFirestore(app, firebaseConfig.databaseId);
export default app;
