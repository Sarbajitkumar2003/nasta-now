
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyD1vpNgqgdzxPYLJdZKvPrhhfyoIa9QMPk",
  authDomain: "nasta-now-live.firebaseapp.com",
  projectId: "nasta-now-live",
  storageBucket: "nasta-now-live.firebasestorage.app",
  messagingSenderId: "191866530903",
  appId: "1:191866530903:web:89ce2c7323561e59c30712",
  measurementId: "G-78XT427SJQ"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export const analyticsPromise = isSupported().then(
  supported => supported ? getAnalytics(app) : null
);

export default app;
