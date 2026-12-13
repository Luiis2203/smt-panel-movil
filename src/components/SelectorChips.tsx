import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colores } from '@/constants/tema';

// Selector de una opción con botones grandes: evita escribir texto libre en el piso de producción.
export function SelectorChips({
  opciones, valor, onCambio, etiqueta,
}: {
  opciones: readonly string[];
  valor: string | null;
  onCambio: (v: string) => void;
  etiqueta: string;
}) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={styles.fila}>
        {opciones.map((op) => {
          const activo = op === valor;
          return (
            <Pressable
              key={op}
              accessibilityRole="radio"
              accessibilityState={{ selected: activo }}
              onPress={() => onCambio(op)}
              style={[styles.chip, activo && styles.chipActivo]}>
              <Text style={[styles.texto, activo && styles.textoActivo]}>{op}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 8 },
  etiqueta: { fontSize: 12, fontWeight: '700', color: colores.gris, textTransform: 'uppercase', letterSpacing: 0.4 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center',
    backgroundColor: colores.blanco, borderWidth: 1.5, borderColor: colores.borde,
  },
  chipActivo: { backgroundColor: colores.marino, borderColor: colores.marino },
  texto: { fontSize: 14, fontWeight: '600', color: colores.texto },
  textoActivo: { color: colores.blanco },
});
