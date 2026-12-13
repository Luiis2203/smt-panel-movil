// Operaciones CRUD de la colección "paros" en Cloud Firestore.
//   Agregar (Create)      -> crearParo
//   Recuperar (Read)      -> escucharParos, escucharParo
//   Actualizar (Update)   -> editarParo, aceptarParo, cerrarParo
//   Borrar (Delete)       -> eliminarParo
// Las reglas de firestore.rules validan cada operación en el servidor; estas funciones solo arman los datos.
import {
  addDoc, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp, updateDoc,
  type Timestamp, type Unsubscribe,
} from 'firebase/firestore';

import type { Perfil } from '@/context/AuthContext';
import { db } from '@/lib/firebase';

export type EstadoParo = 'reportado' | 'aceptado' | 'cerrado';

export type Paro = {
  id: string;
  linea: string;
  maquina: string;
  tipoFalla: string;
  comentario: string;
  estado: EstadoParo;
  reportadoPor: string;
  reportadoPorNombre: string;
  reportadoEn: Timestamp | null; // null mientras el servidor asigna la hora
  tecnicoUid?: string;
  tecnicoNombre?: string;
  aceptadoEn?: Timestamp | null;
  causa?: string;
  diagnostico?: string;
  cerradoEn?: Timestamp | null;
};

const coleccion = collection(db, 'paros');

function aParo(id: string, datos: Record<string, unknown>): Paro {
  return { id, ...(datos as Omit<Paro, 'id'>) };
}

// CREATE: el líder reporta un paro nuevo. La hora la pone el servidor (serverTimestamp), no el celular.
export async function crearParo(
  perfil: Perfil,
  datos: { linea: string; maquina: string; tipoFalla: string; comentario: string },
): Promise<string> {
  const ref = await addDoc(coleccion, {
    linea: datos.linea,
    maquina: datos.maquina,
    tipoFalla: datos.tipoFalla,
    comentario: datos.comentario.trim(),
    estado: 'reportado',
    reportadoPor: perfil.uid,
    reportadoPorNombre: perfil.nombre,
    reportadoEn: serverTimestamp(),
  });
  return ref.id;
}

// READ: lista en tiempo real de los 100 paros más recientes.
export function escucharParos(
  alCambiar: (paros: Paro[]) => void,
  alFallar: (error: Error) => void,
): Unsubscribe {
  const q = query(coleccion, orderBy('reportadoEn', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => alCambiar(snap.docs.map((d) => aParo(d.id, d.data()))),
    alFallar,
  );
}

// READ: un paro en tiempo real (pantalla de detalle).
export function escucharParo(
  id: string,
  alCambiar: (paro: Paro | null) => void,
  alFallar: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, 'paros', id),
    (snap) => alCambiar(snap.exists() ? aParo(snap.id, snap.data()) : null),
    alFallar,
  );
}

// UPDATE: el líder corrige su reporte mientras nadie lo ha aceptado.
export function editarParo(id: string, cambios: { tipoFalla: string; comentario: string }) {
  return updateDoc(doc(db, 'paros', id), {
    tipoFalla: cambios.tipoFalla,
    comentario: cambios.comentario.trim(),
  });
}

// UPDATE: el técnico acepta la falla; desde aquí se mide el tiempo de respuesta.
export function aceptarParo(id: string, tecnico: Perfil) {
  return updateDoc(doc(db, 'paros', id), {
    estado: 'aceptado',
    tecnicoUid: tecnico.uid,
    tecnicoNombre: tecnico.nombre,
    aceptadoEn: serverTimestamp(),
  });
}

// UPDATE: el técnico cierra la falla con causa raíz y diagnóstico.
export function cerrarParo(id: string, cierre: { causa: string; diagnostico: string }) {
  return updateDoc(doc(db, 'paros', id), {
    estado: 'cerrado',
    causa: cierre.causa,
    diagnostico: cierre.diagnostico.trim(),
    cerradoEn: serverTimestamp(),
  });
}

// DELETE: el líder elimina un reporte erróneo propio que aún no se atiende.
export function eliminarParo(id: string) {
  return deleteDoc(doc(db, 'paros', id));
}
