import { StyleSheet, Text, View } from 'react-native';

import { colores } from '@/constants/tema';
import type { EstadoParo } from '@/lib/paros';

// Color de estado tipo andon, siempre acompañado de texto (no depende solo del color).
const config: Record<EstadoParo, { texto: string; color: string; fondo: string }> = {
  reportado: { texto: 'Sin atender', color: colores.paro, fondo: colores.paroClaro },
  aceptado: { texto: 'En reparación', color: colores.cambio, fondo: colores.cambioClaro },
  cerrado: { texto: 'Cerrado', color: colores.ok, fondo: colores.okClaro },
};

export function EstadoPill({ estado }: { estado: EstadoParo }) {
  const c = config[estado];
  return (
    <View style={[styles.pill, { backgroundColor: c.fondo }]}>
      <View style={[styles.punto, { backgroundColor: c.color }]} />
      <Text style={[styles.texto, { color: c.color }]}>{c.texto}</Text>
    </View>
  );
}

export const colorEstado = (estado: EstadoParo) => config[estado].color;

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  punto: { width: 7, height: 7, borderRadius: 4 },
  texto: { fontSize: 12, fontWeight: '700' },
});
