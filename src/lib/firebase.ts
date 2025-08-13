// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "xusnixat",
  appId: "1:128170349693:web:0f7bcd14a0a1c533f9cd14",
  storageBucket: "xusnixat.firebasestorage.app",
  apiKey: "AIzaSyCf1_FxZSRrs3mRSsYZrFza-aOKiWHdqeU",
  authDomain: "xusnixat.firebaseapp.com",
  messagingSenderId: "128170349693",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { app, db, auth, storage };