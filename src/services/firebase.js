import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDjd7V92LboTh_MDi-faakmHVo4HAXMqbI",
  authDomain: "task-manager-c5f44.firebaseapp.com",
  projectId: "task-manager-c5f44",
  storageBucket: "task-manager-c5f44.firebasestorage.app",
  messagingSenderId: "443879968670",
  appId: "1:443879968670:web:5b76aa77adab83a72b508f",
  measurementId: "G-NN582SHLQT"
};

const app = initializeApp(firebaseConfig);

// Force longPolling here 👇
const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  useFetchStreams: false, // Optional: helps in some environments
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

export const auth = getAuth(app);
export { db };
