// Firebase config & initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";

export const firebaseConfig = {
  apiKey: "AIzaSyBGJCUaNJMQGlkZErlMMKR2El17Gc4bs1I",
  authDomain: "thiep-moi-dam-hoi.firebaseapp.com",
  projectId: "thiep-moi-dam-hoi",
  storageBucket: "thiep-moi-dam-hoi.firebasestorage.app",
  messagingSenderId: "825297545850",
  appId: "1:825297545850:web:0955af66042be6090069c3",
  measurementId: "G-3K52LJ5J8M"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const analytics = getAnalytics(app); 