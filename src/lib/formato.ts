import type { Timestamp } from 'firebase/firestore';

// Convierte la diferencia entre dos marcas de tiempo a texto legible: "4 min 20 s" o "1 h 05 min".
export function duracion(desde?: Timestamp | null, hasta?: Timestamp | null | Date): string {
  if (!desde) return '—';
  const fin = hasta instanceof Date ? hasta.getTime() : hasta ? hasta.toMillis() : Date.now();
  const seg = Math.max(0, Math.round((fin - desde.toMillis()) / 1000));
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = seg % 60;
  if (h > 0) return `${h} h ${String(m).padStart(2, '0')} min`;
  if (m > 0) return `${m} min ${String(s).padStart(2, '0')} s`;
  return `${s} s`;
}

export function horaCorta(ts?: Timestamp | null): string {
  if (!ts) return 'enviando…';
  return ts.toDate().toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

// Traduce los errores de Firebase a mensajes para el usuario, sin revelar detalles internos.
export function mensajeError(error: unknown): string {
  const codigo = typeof error === 'object' && error && 'code' in error ? String((error as { code: unknown }).code) : '';
  switch (codigo) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      // Mismo mensaje en todos los casos para no revelar qué correos existen.
      return 'Correo o contraseña incorrectos.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera unos minutos antes de volver a intentar.';
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'Sin conexión. Revisa tu red e inténtalo de nuevo.';
    case 'permission-denied':
      return 'No tienes permiso para realizar esta acción.';
    default:
      return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
  }
}
