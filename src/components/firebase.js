// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth} from "firebase/auth";
import { getFirestore } from "firebase/firestore"; 
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyAoWewThciOfml_nF-W0ZFzSs750XiIgwo",
  authDomain: "mycar-a9d03.firebaseapp.com",
  projectId: "mycar-a9d03",
  storageBucket: "mycar-a9d03.firebasestorage.app",
  messagingSenderId: "721444506279",
  appId: "1:721444506279:web:babe00208fa4a5b713e982",
  measurementId: "G-5DWS9T39LJ"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth();
export const db = getFirestore(app);

export default app;