import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  projectId: "attendassist-olbwo",
  appId: "1:522026970872:web:1972fb86daf5d8436bd50d",
  storageBucket: "attendassist-olbwo.firebasestorage.app",
  apiKey: "AIzaSyCI72WXH5uoknf0otfW6Mc_OyXt-75vh30",
  authDomain: "attendassist-olbwo.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "522026970872"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
