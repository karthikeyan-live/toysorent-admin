import { initializeApp, type FirebaseApp } from "firebase/app";

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const ENV_VAR_MAP: Record<keyof FirebaseConfig, string> = {
  apiKey: "VITE_FIREBASE_API_KEY",
  authDomain: "VITE_FIREBASE_AUTH_DOMAIN",
  projectId: "VITE_FIREBASE_PROJECT_ID",
  storageBucket: "VITE_FIREBASE_STORAGE_BUCKET",
  messagingSenderId: "VITE_FIREBASE_MESSAGING_SENDER_ID",
  appId: "VITE_FIREBASE_APP_ID",
};

export function initializeFirebase(): FirebaseApp | null {
  const missingVars: string[] = [];
  const config = {} as Record<string, string>;

  for (const [key, envVar] of Object.entries(ENV_VAR_MAP)) {
    const value = import.meta.env[envVar] as string | undefined;
    if (!value) {
      missingVars.push(envVar);
    } else {
      config[key] = value;
    }
  }

  if (missingVars.length > 0) {
    console.warn(
      `[Firebase] Missing environment variables: ${missingVars.join(", ")}. Firebase will not be initialized.`
    );
    return null;
  }

  return initializeApp(config as unknown as FirebaseConfig);
}

export const firebaseApp = initializeFirebase();
