import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAl7Wb3_XQ1UQJmSdCzr6Sq14FpTJedA1s",
  authDomain: "mindful-insights-studio.firebaseapp.com",
  projectId: "mindful-insights-studio",
  storageBucket: "mindful-insights-studio.appspot.com",
  messagingSenderId: "1082512738733",
  appId: "1:1082512738733:web:4e73c5b95ce70172428669",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
