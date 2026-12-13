// La versión para React Native de Firebase Auth exporta getReactNativePersistence,
// pero los tipos públicos del paquete "firebase" no la declaran. Esta declaración se la indica a TypeScript.
import type { Persistence } from 'firebase/auth';

declare module 'firebase/auth' {
  export function getReactNativePersistence(storage: unknown): Persistence;
}
