// Conexión única a Firebase (Authentication + Cloud Firestore).
// Los valores se leen de variables de entorno EXPO_PUBLIC_* definidas en el archivo .env,
// que no se sube al repositorio (ver .env.example).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const faltantes = Object.entries(firebaseConfig).filter(([, valor]) => !valor).map(([clave]) => clave);
if (faltantes.length > 0) {
  throw new Error(
    `Falta configurar Firebase en el archivo .env: ${faltantes.join(', ')}. Copia .env.example como .env y llena los valores.`,
  );
}

// getApps() evita inicializar Firebase dos veces cuando la app se recarga en desarrollo.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function crearAuth(): Auth {
  if (Platform.OS === 'web') return getAuth(app);
  try {
    // En el celular la sesión se guarda en AsyncStorage para no pedir el inicio de sesión cada vez.
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    // initializeAuth falla si ya se inicializó (recarga en caliente); en ese caso se reutiliza.
    return getAuth(app);
  }
}

export const auth = crearAuth();
export const db = getFirestore(app);
