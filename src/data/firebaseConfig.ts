import { initializeApp } from 'firebase/app';
import { initializeAuth, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

/**
 * [IMPORTANT] Configurează Firebase aici.
 * Obține aceste date din Firebase Console -> Project Settings.
 */
const firebaseConfig = {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "goalflow-app-43c6a.firebaseapp.com",
    projectId: "goalflow-app-43c6a",
    storageBucket: "goalflow-app-43c6a.firebasestorage.app",
    messagingSenderId: "55326847326",
    appId: "1:55326847326:web:d18179a0e1525788865fcf",
    measurementId: "G-0DFWPGLRVM"
};

const app = initializeApp(firebaseConfig);

let authInstance;
if (Platform.OS === 'web') {
    authInstance = getAuth(app);
} else {
    // Evităm eroarea de pe web
    const firebaseAuth = require('firebase/auth');
    authInstance = initializeAuth(app, {
        persistence: firebaseAuth.getReactNativePersistence(ReactNativeAsyncStorage)
    });
}

export const auth = authInstance;

export const db = getFirestore(app);

export default app;
