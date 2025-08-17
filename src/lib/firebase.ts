
// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "xusnixat",
  appId: "1:128170349693:web:0f7bcd14a0a1c533f9cd14",
  storageBucket: "xusnixat.appspot.com",
  apiKey: "AIzaSyCf1_FxZSRrs3mRSsYZrFza-aOKiWHdqeU",
  authDomain: "xusnixat.firebaseapp.com",
  messagingSenderId: "128170349693",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with offline persistence
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});

const auth = getAuth(app);
const storage = getStorage(app);

export { app, db, auth, storage };
