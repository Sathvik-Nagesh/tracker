// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC272OtTUScPRkzzMqPo02qaI_6EfFQu54",
  authDomain: "tracker-28a8c.firebaseapp.com",
  projectId: "tracker-28a8c",
  storageBucket: "tracker-28a8c.firebasestorage.app",
  messagingSenderId: "1047310114221",
  appId: "1:1047310114221:web:2b1bc26f6aa932d1725524"
};

import { getAuth, browserLocalPersistence, setPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Ensure session persistence across tabs and reloads
setPersistence(auth, browserLocalPersistence).catch((error) => {
  console.error("Firebase persistence error:", error);
});