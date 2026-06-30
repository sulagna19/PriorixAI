import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCHM_N9Q9Q5zrDeUuDxhXFZubaBJ1c2VFQ",
  authDomain: "priorixai-d97c1.firebaseapp.com",
  projectId: "priorixai-d97c1",
  storageBucket: "priorixai-d97c1.firebasestorage.app",
  messagingSenderId: "993588001763",
  appId: "1:993588001763:web:b716cb70ff8ad90e333ed6"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { auth, db, googleProvider };