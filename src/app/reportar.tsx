// Pantalla 4: Reportar paro. Es la parte "Agregar" del CRUD (RF-02).
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { Boton } from '@/components/Boton';
import { SelectorChips } from '@/components/SelectorChips';
import { LINEAS, MAQUINAS, MAX_COMENTARIO, TIPOS_FALLA } from '@/constants/catalogos';
import { colores } from '@/constants/tema';
import { useAuth } from '@/context/AuthContext';
import { mensajeError } from '@/lib/formato';
import { crearParo } from '@/lib/paros';

export default function Reportar() {
  const { perfil } = useAuth();
  const [linea, setLinea] = useState<string | null>(null);
  const [maquina, setMaquina] = useState<string | null>(null);
  const [tipoFalla, setTipoFalla] = useState<string | null>(null);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  const completo = linea && maquina && tipoFalla;

  const enviar = async () => {
    if (!perfil || !linea || !maquina || !tipoFalla) return;
    setEnviando(true);
    try {
      await crearParo(perfil, { linea, maquina, tipoFalla, comentario });
      router.back();
    } catch (e) {
      Alert.alert('No se pudo reportar', mensajeError(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
      <SelectorChips etiqueta="1. Línea" opciones={LINEAS} valor={linea} onCambio={setLinea} />
      <SelectorChips etiqueta="2. Máquina" opciones={MAQUINAS} valor={maquina} onCambio={setMaquina} />
      <SelectorChips etiqueta="3. Tipo de falla" opciones={TIPOS_FALLA} valor={tipoFalla} onCambio={setTipoFalla} />
      <Text style={styles.etiqueta}>Comentario (opcional)</Text>
      <TextInput
        style={styles.area}
        value={comentario}
        onChangeText={setComentario}
        placeholder="Ej. pierde componentes en la boquilla 2"
        multiline
        maxLength={MAX_COMENTARIO}
      />
      <Text style={styles.contador}>{comentario.length}/{MAX_COMENTARIO}</Text>
      <Text style={styles.aviso}>Al enviar, el paro aparece al instante en la lista de mantenimiento y empieza a contar el tiempo.</Text>
      <Boton titulo="Enviar reporte" variante="peligro" onPress={enviar} cargando={enviando} deshabilitado={!completo} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 16, gap: 16, paddingBottom: 40 },
  etiqueta: { fontSize: 12, fontWeight: '700', color: colores.gris, textTransform: 'uppercase', letterSpacing: 0.4 },
  area: {
    minHeight: 90, borderRadius: 12, borderWidth: 1.5, borderColor: colores.borde, backgroundColor: colores.blanco,
    padding: 12, fontSize: 15, textAlignVertical: 'top', color: colores.texto, marginTop: -8,
  },
  contador: { alignSelf: 'flex-end', fontSize: 12, color: colores.gris, marginTop: -10 },
  aviso: { backgroundColor: colores.verdeAzuladoClaro, color: '#0B5F56', padding: 12, borderRadius: 12, fontSize: 13 },
});
