// Pantallas 8 y 9: Detalle y cierre de una falla.
// Aquí están las partes "Actualizar" (editar, aceptar, cerrar) y "Borrar" del CRUD.
// Cada acción se muestra solo al rol y en el estado que corresponde; las reglas de Firestore lo vuelven a validar en el servidor.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Boton } from '@/components/Boton';
import { EstadoPill } from '@/components/EstadoPill';
import { SelectorChips } from '@/components/SelectorChips';
import { CAUSAS, MAX_COMENTARIO, MAX_DIAGNOSTICO, TIPOS_FALLA } from '@/constants/catalogos';
import { colores } from '@/constants/tema';
import { useAuth } from '@/context/AuthContext';
import { duracion, horaCorta, mensajeError } from '@/lib/formato';
import { aceptarParo, cerrarParo, editarParo, eliminarParo, escucharParo, type Paro } from '@/lib/paros';

export default function DetalleParo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { perfil } = useAuth();
  const [paro, setParo] = useState<Paro | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [, setTic] = useState(0);

  // Edición (líder)
  const [editando, setEditando] = useState(false);
  const [tipoFalla, setTipoFalla] = useState<string | null>(null);
  const [comentario, setComentario] = useState('');
  // Cierre (técnico)
  const [causa, setCausa] = useState<string | null>(null);
  const [diagnostico, setDiagnostico] = useState('');

  useEffect(() => {
    if (!id) return;
    return escucharParo(id, setParo, (e) => setError(mensajeError(e)));
  }, [id]);

  // Refresca el cronómetro cada segundo mientras el paro siga abierto.
  useEffect(() => {
    if (!paro || paro.estado === 'cerrado') return;
    const t = setInterval(() => setTic((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [paro]);

  if (error) return <Text style={styles.mensaje}>{error}</Text>;
  if (paro === undefined) return <ActivityIndicator style={{ marginTop: 40 }} color={colores.marino} />;
  if (paro === null) return <Text style={styles.mensaje}>Este paro ya no existe.</Text>;

  const esLider = perfil?.rol === 'lider';
  const esTecnico = perfil?.rol === 'tecnico';
  const esMio = paro.reportadoPor === perfil?.uid;
  const puedeEditar = esLider && esMio && paro.estado === 'reportado';
  const puedeAceptar = esTecnico && paro.estado === 'reportado';
  const puedeCerrar = esTecnico && paro.estado === 'aceptado' && paro.tecnicoUid === perfil?.uid;

  const ejecutar = async (accion: () => Promise<unknown>, alTerminar?: () => void) => {
    setOcupado(true);
    try {
      await accion();
      alTerminar?.();
    } catch (e) {
      Alert.alert('No se pudo completar', mensajeError(e));
    } finally {
      setOcupado(false);
    }
  };

  const iniciarEdicion = () => {
    setTipoFalla(paro.tipoFalla);
    setComentario(paro.comentario);
    setEditando(true);
  };

  const confirmarEliminar = () =>
    Alert.alert('Eliminar reporte', 'Se borrará este reporte de paro. Esta acción no se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => ejecutar(() => eliminarParo(paro.id), () => router.back()) },
    ]);

  // Tiempos: respuesta = reporte → aceptación; reparación = aceptación → cierre; perdido = reporte → cierre.
  const respuesta = duracion(paro.reportadoEn, paro.aceptadoEn ?? undefined);
  const reparacion = paro.aceptadoEn ? duracion(paro.aceptadoEn, paro.cerradoEn ?? undefined) : '—';
  const perdido = duracion(paro.reportadoEn, paro.cerradoEn ?? undefined);

  return (
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
      <View style={styles.tarjeta}>
        <Text style={styles.titulo}>{paro.linea} · {paro.maquina}</Text>
        <EstadoPill estado={paro.estado} />
        <View style={styles.tiempos}>
          <Tiempo etiqueta="Respuesta" valor={paro.estado === 'reportado' ? perdido : respuesta} />
          <Tiempo etiqueta="Reparación" valor={reparacion} />
          <Tiempo etiqueta="Tiempo perdido" valor={perdido} resaltar />
        </View>
      </View>

      <View style={styles.tarjeta}>
        <Dato etiqueta="Tipo de falla" valor={paro.tipoFalla} />
        <Dato etiqueta="Comentario" valor={paro.comentario || 'Sin comentario'} />
        <Dato etiqueta="Reportó" valor={`${paro.reportadoPorNombre} · ${horaCorta(paro.reportadoEn)}`} />
        {paro.tecnicoNombre ? <Dato etiqueta="Técnico" valor={`${paro.tecnicoNombre} · ${horaCorta(paro.aceptadoEn)}`} /> : null}
        {paro.estado === 'cerrado' ? (
          <>
            <Dato etiqueta="Causa raíz" valor={paro.causa ?? '—'} />
            <Dato etiqueta="Diagnóstico y acción" valor={paro.diagnostico ?? '—'} />
            <Dato etiqueta="Cerrado" valor={horaCorta(paro.cerradoEn)} />
          </>
        ) : null}
      </View>

      {/* UPDATE (líder): corregir el reporte mientras nadie lo atiende */}
      {puedeEditar && editando ? (
        <View style={styles.tarjeta}>
          <SelectorChips etiqueta="Tipo de falla" opciones={TIPOS_FALLA} valor={tipoFalla} onCambio={setTipoFalla} />
          <TextInput style={styles.area} value={comentario} onChangeText={setComentario} multiline maxLength={MAX_COMENTARIO} placeholder="Comentario" />
          <Boton
            titulo="Guardar cambios"
            cargando={ocupado}
            deshabilitado={!tipoFalla}
            onPress={() => ejecutar(() => editarParo(paro.id, { tipoFalla: tipoFalla!, comentario }), () => setEditando(false))}
          />
          <Boton titulo="Cancelar" variante="secundario" onPress={() => setEditando(false)} />
        </View>
      ) : null}
      {puedeEditar && !editando ? (
        <View style={styles.acciones}>
          <Boton titulo="Editar reporte" variante="secundario" onPress={iniciarEdicion} />
          {/* DELETE (líder): eliminar un reporte erróneo */}
          <Boton titulo="Eliminar reporte" variante="peligro" cargando={ocupado} onPress={confirmarEliminar} />
        </View>
      ) : null}

      {/* UPDATE (técnico): aceptar la falla */}
      {puedeAceptar && perfil ? (
        <Boton titulo="Aceptar falla" cargando={ocupado} onPress={() => ejecutar(() => aceptarParo(paro.id, perfil))} />
      ) : null}

      {/* UPDATE (técnico): cerrar la falla con diagnóstico */}
      {puedeCerrar ? (
        <View style={styles.tarjeta}>
          <Text style={styles.subtitulo}>Cerrar falla</Text>
          <SelectorChips etiqueta="Causa raíz" opciones={CAUSAS} valor={causa} onCambio={setCausa} />
          <TextInput
            style={styles.area}
            value={diagnostico}
            onChangeText={setDiagnostico}
            multiline
            maxLength={MAX_DIAGNOSTICO}
            placeholder="Diagnóstico y acción realizada"
          />
          <Boton
            titulo="Confirmar cierre"
            cargando={ocupado}
            deshabilitado={!causa || !diagnostico.trim()}
            onPress={() => ejecutar(() => cerrarParo(paro.id, { causa: causa!, diagnostico }))}
          />
        </View>
      ) : null}

      {esTecnico && paro.estado === 'aceptado' && !puedeCerrar ? (
        <Text style={styles.nota}>Esta falla la atiende {paro.tecnicoNombre}. Solo esa persona puede cerrarla.</Text>
      ) : null}
    </ScrollView>
  );
}

function Tiempo({ etiqueta, valor, resaltar }: { etiqueta: string; valor: string; resaltar?: boolean }) {
  return (
    <View style={styles.tiempo}>
      <Text style={[styles.tiempoValor, resaltar && { color: colores.paro }]}>{valor}</Text>
      <Text style={styles.tiempoEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View style={styles.dato}>
      <Text style={styles.datoEtiqueta}>{etiqueta}</Text>
      <Text style={styles.datoValor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 16, gap: 12, paddingBottom: 40 },
  mensaje: { margin: 24, color: colores.gris, textAlign: 'center' },
  tarjeta: { backgroundColor: colores.blanco, borderRadius: 16, padding: 14, gap: 10 },
  titulo: { fontSize: 20, fontWeight: '800', color: colores.marino },
  subtitulo: { fontSize: 16, fontWeight: '700', color: colores.marino },
  tiempos: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colores.claro, paddingTop: 10 },
  tiempo: { flex: 1, alignItems: 'center' },
  tiempoValor: { fontSize: 15, fontWeight: '800', color: colores.marino },
  tiempoEtiqueta: { fontSize: 11, color: colores.gris, marginTop: 2 },
  dato: { gap: 2 },
  datoEtiqueta: { fontSize: 12, color: colores.gris },
  datoValor: { fontSize: 15, color: colores.texto, fontWeight: '600' },
  acciones: { gap: 10 },
  area: {
    minHeight: 84, borderRadius: 12, borderWidth: 1.5, borderColor: colores.borde,
    padding: 12, fontSize: 15, textAlignVertical: 'top', color: colores.texto,
  },
  nota: { color: colores.gris, textAlign: 'center' },
});
