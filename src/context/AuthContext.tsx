// Contexto de sesión: expone el usuario autenticado y su perfil (nombre y rol) guardado en Firestore.
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { auth, db } from '@/lib/firebase';

export type Rol = 'lider' | 'tecnico';
export type Perfil = { uid: string; nombre: string; rol: Rol };

type ValorAuth = {
  usuario: User | null;
  perfil: Perfil | null;
  cargando: boolean;
  errorPerfil: string | null;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
};

const AuthContext = createContext<ValorAuth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorPerfil, setErrorPerfil] = useState<string | null>(null);

  useEffect(() => {
    // Firebase avisa cada vez que cambia la sesión (inicio, cierre o sesión recuperada al abrir la app).
    const cancelar = onAuthStateChanged(auth, async (u) => {
      setCargando(true);
      setErrorPerfil(null);
      setUsuario(u);
      if (!u) {
        setPerfil(null);
        setCargando(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'usuarios', u.uid));
        const datos = snap.data();
        if (!snap.exists() || (datos?.rol !== 'lider' && datos?.rol !== 'tecnico')) {
          // Un usuario sin perfil válido no tiene permisos: se cierra la sesión.
          setErrorPerfil('Tu usuario no tiene un rol asignado. Pide a tu supervisor que lo registre.');
          setPerfil(null);
          await signOut(auth);
        } else {
          setPerfil({ uid: u.uid, nombre: String(datos.nombre ?? u.email ?? 'Usuario'), rol: datos.rol });
        }
      } catch {
        setErrorPerfil('No se pudo cargar tu perfil. Revisa tu conexión e inténtalo de nuevo.');
        setPerfil(null);
        await signOut(auth);
      } finally {
        setCargando(false);
      }
    });
    return cancelar;
  }, []);

  const valor: ValorAuth = {
    usuario,
    perfil,
    cargando,
    errorPerfil,
    iniciarSesion: async (correo, contrasena) => {
      await signInWithEmailAndPassword(auth, correo.trim(), contrasena);
    },
    cerrarSesion: () => signOut(auth),
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): ValorAuth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  return ctx;
}
