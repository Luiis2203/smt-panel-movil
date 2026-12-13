import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { colores } from '@/constants/tema';

type Variante = 'primario' | 'peligro' | 'marino' | 'secundario';

const fondos: Record<Variante, string> = {
  primario: colores.verdeAzulado,
  peligro: colores.paro,
  marino: colores.marino,
  secundario: colores.blanco,
};

export function Boton({
  titulo, onPress, variante = 'primario', cargando = false, deshabilitado = false, estilo,
}: {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  cargando?: boolean;
  deshabilitado?: boolean;
  estilo?: ViewStyle;
}) {
  const inactivo = deshabilitado || cargando;
  const colorTexto = variante === 'secundario' ? colores.marino : colores.blanco;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactivo, busy: cargando }}
      onPress={onPress}
      disabled={inactivo}
      style={({ pressed }) => [
        styles.base,
        // Falso positivo revisado: `variante` es un tipo cerrado (Variante) que fija el código,
        // no un dato del usuario ni de la base de datos.
        // eslint-disable-next-line security/detect-object-injection
        { backgroundColor: fondos[variante], opacity: inactivo ? 0.55 : pressed ? 0.85 : 1 },
        variante === 'secundario' && styles.contorno,
        estilo,
      ]}>
      {cargando ? <ActivityIndicator color={colorTexto} /> : <Text style={[styles.texto, { color: colorTexto }]}>{titulo}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 52 de alto: por encima del mínimo de 48 dp recomendado para objetivos táctiles.
  base: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  contorno: { borderWidth: 1.5, borderColor: colores.borde },
  texto: { fontSize: 16, fontWeight: '700' },
});
