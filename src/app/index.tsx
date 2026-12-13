// Pantalla 6 (Paros activos): lista en tiempo real de los paros. Es la parte "Recuperar" del CRUD.
import { Stack, router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton } from '@/components/Boton';
import { EstadoPill, colorEstado } from '@/components/EstadoPill';
import { colores } from '@/constants/tema';
import { useAuth } from '@/context/AuthContext';
import { duracion, horaCorta, mensajeError } from '@/lib/formato';
import { escucharParos, type Paro } from '@/lib/paros';

type Filtro = 'activos' | 'cerrados' | 'todos';

export default function ListaParos() {
  const { perfil, cerrarSesion } = useAuth();
  const [paros, setParos] = useState<Paro[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('activos');

  useEffect(() => {
    // onSnapshot mantiene la lista sincronizada: si otro usuario reporta o cierra un paro, aparece al instante.
    const cancelar = escucharParos(
      (lista) => {
        setParos(lista);
        setError(null);
      },
      (e) => setError(mensajeError(e)),
    );
    return cancelar;
  }, []);

  const visibles = useMemo(() => {
    if (!paros) return [];
    if (filtro === 'activos') return paros.filter((p) => p.estado !== 'cerrado');
    if (filtro === 'cerrados') return paros.filter((p) => p.estado === 'cerrado');
    return paros;
  }, [paros, filtro]);

  const activos = paros?.filter((p) => p.estado !== 'cerrado').length ?? 0;

  return (
    <SafeAreaView style={styles.fondo} edges={['bottom']}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={cerrarSesion} accessibilityRole="button" hitSlop={12}>
              <Text style={styles.salir}>Salir</Text>
            </Pressable>
          ),
        }}
      />
      <View style={styles.resumen}>
        <Text style={styles.saludo}>Hola, {perfil?.nombre}</Text>
        <Text style={styles.rol}>{perfil?.rol === 'lider' ? 'Líder de línea' : 'Técnico de mantenimiento'}</Text>
        <View style={[styles.kpi, activos > 0 && styles.kpiAlerta]}>
          <Text style={[styles.kpiValor, activos > 0 && { color: colores.paro }]}>{activos}</Text>
          <Text style={styles.kpiTexto}>{activos === 1 ? 'paro activo' : 'paros activos'}</Text>
        </View>
      </View>

      <View style={styles.segmento}>
        {(['activos', 'cerrados', 'todos'] as Filtro[]).map((f) => (
          <Pressable key={f} onPress={() => setFiltro(f)} style={[styles.opcion, filtro === f && styles.opcionActiva]}>
            <Text style={[styles.opcionTexto, filtro === f && styles.opcionTextoActiva]}>
              {f === 'activos' ? 'Activos' : f === 'cerrados' ? 'Cerrados' : 'Todos'}
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {paros === null && !error ? <ActivityIndicator style={{ marginTop: 32 }} color={colores.marino} /> : null}

      <FlatList
        data={visibles}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={
          paros !== null ? <Text style={styles.vacio}>No hay paros en esta vista.</Text> : undefined
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/paro/[id]', params: { id: item.id } })}
            style={({ pressed }) => [styles.tarjeta, { borderLeftColor: colorEstado(item.estado), opacity: pressed ? 0.8 : 1 }]}>
            <View style={styles.filaTitulo}>
              <Text style={styles.tarjetaTitulo}>{item.linea} · {item.maquina}</Text>
              {item.estado !== 'cerrado' ? (
                <Text style={[styles.cronometro, { color: colorEstado(item.estado) }]}>{duracion(item.reportadoEn)}</Text>
              ) : null}
            </View>
            <Text style={styles.detalle}>{item.tipoFalla} · reportó {item.reportadoPorNombre}</Text>
            <View style={styles.filaPie}>
              <EstadoPill estado={item.estado} />
              <Text style={styles.hora}>{horaCorta(item.reportadoEn)}</Text>
            </View>
          </Pressable>
        )}
      />

      {perfil?.rol === 'lider' ? (
        <Boton titulo="Reportar paro" variante="peligro" onPress={() => router.push('/reportar')} estilo={styles.boton} />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.fondo },
  salir: { color: colores.blanco, fontWeight: '700', fontSize: 15 },
  resumen: { backgroundColor: colores.marino, paddingHorizontal: 16, paddingBottom: 16, gap: 2 },
  saludo: { color: colores.blanco, fontSize: 20, fontWeight: '700' },
  rol: { color: '#B9C7DA', fontSize: 13 },
  kpi: { marginTop: 10, backgroundColor: colores.blanco, borderRadius: 14, padding: 12, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  kpiAlerta: { backgroundColor: colores.paroClaro },
  kpiValor: { fontSize: 26, fontWeight: '800', color: colores.marino },
  kpiTexto: { fontSize: 14, color: colores.gris, fontWeight: '600' },
  segmento: { flexDirection: 'row', margin: 16, marginBottom: 4, backgroundColor: '#E4EAF2', borderRadius: 12, padding: 3 },
  opcion: { flex: 1, minHeight: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  opcionActiva: { backgroundColor: colores.blanco },
  opcionTexto: { fontSize: 14, fontWeight: '600', color: colores.gris },
  opcionTextoActiva: { color: colores.marino },
  error: { color: colores.paro, marginHorizontal: 16, marginTop: 8 },
  lista: { padding: 16, gap: 10, paddingBottom: 100 },
  vacio: { textAlign: 'center', color: colores.gris, marginTop: 24 },
  tarjeta: { backgroundColor: colores.blanco, borderRadius: 16, padding: 14, borderLeftWidth: 5, gap: 6 },
  filaTitulo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tarjetaTitulo: { fontSize: 16, fontWeight: '700', color: colores.marino, flexShrink: 1 },
  cronometro: { fontSize: 14, fontWeight: '800' },
  detalle: { fontSize: 13, color: colores.gris },
  filaPie: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hora: { fontSize: 12, color: colores.gris },
  boton: { position: 'absolute', left: 16, right: 16, bottom: 24 },
});
