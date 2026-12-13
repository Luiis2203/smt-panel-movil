import { StyleSheet, Text, View } from 'react-native';

import { colores } from '@/constants/tema';
import type { EstadoParo } from '@/lib/paros';

type Apariencia = { texto: string; color: string; fondo: string };

// Color de estado tipo andon, siempre acompañado de texto (no depende solo del color).
// Se usa un Map en lugar de un objeto literal: el estado llega desde Firestore y,
// si trajera un valor inesperado, Map.get() devuelve undefined sin tocar propiedades
// heredadas del prototipo (p. ej. "constructor") y la app muestra un estado neutro
// en lugar de fallar.
const config = new Map<EstadoParo, Apariencia>([
  ['reportado', { texto: 'Sin atender', color: colores.paro, fondo: colores.paroClaro }],
  ['aceptado', { texto: 'En reparación', color: colores.cambio, fondo: colores.cambioClaro }],
  ['cerrado', { texto: 'Cerrado', color: colores.ok, fondo: colores.okClaro }],
]);

const DESCONOCIDO: Apariencia = { texto: 'Desconocido', color: colores.gris, fondo: colores.fondo };

function apariencia(estado: EstadoParo): Apariencia {
  return config.get(estado) ?? DESCONOCIDO;
}

export function EstadoPill({ estado }: { estado: EstadoParo }) {
  const c = apariencia(estado);
  return (
    <View style={[styles.pill, { backgroundColor: c.fondo }]}>
      <View style={[styles.punto, { backgroundColor: c.color }]} />
      <Text style={[styles.texto, { color: c.color }]}>{c.texto}</Text>
    </View>
  );
}

export const colorEstado = (estado: EstadoParo) => apariencia(estado).color;

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  punto: { width: 7, height: 7, borderRadius: 4 },
  texto: { fontSize: 12, fontWeight: '700' },
});
