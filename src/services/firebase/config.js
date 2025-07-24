import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyCa9vQACMbsBkFREeCzGEwe2QIXdRf1yv0",
  authDomain: "connet-cc316.firebaseapp.com",
  databaseURL: "https://connet-cc316-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "connet-cc316",
  storageBucket: "connet-cc316.firebasestorage.app",
  messagingSenderId: "77063875793",
  appId: "1:77063875793:web:9089ffa390c7cb939629f0",
  measurementId: "G-PFLC17MVLN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

export default app;