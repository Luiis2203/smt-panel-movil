// Pantalla 1: Inicio de sesión (RF-01).
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton } from '@/components/Boton';
import { colores } from '@/constants/tema';
import { useAuth } from '@/context/AuthContext';
import { mensajeError } from '@/lib/formato';

export default function Login() {
  const { iniciarSesion, errorPerfil } = useAuth();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const entrar = async () => {
    if (!correo.trim() || !contrasena) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      await iniciarSesion(correo, contrasena);
      // Al iniciar sesión, el layout raíz cambia de pantalla automáticamente.
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setEnviando(false);
    }
  };

  const aviso = error ?? errorPerfil;

  return (
    <SafeAreaView style={styles.fondo}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.contenido}>
        <View style={styles.marca}>
          <Text style={styles.titulo}>SMT Panel Móvil</Text>
          <Text style={styles.lema}>La línea en tu mano</Text>
        </View>

        <View style={styles.tarjeta}>
          <Text style={styles.encabezado}>Iniciar sesión</Text>
          <Text style={styles.etiqueta}>Correo</Text>
          <TextInput
            style={styles.campo}
            value={correo}
            onChangeText={setCorreo}
            placeholder="usuario@empresa.com"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="username"
            autoComplete="email"
          />
          <Text style={styles.etiqueta}>Contraseña</Text>
          <TextInput
            style={styles.campo}
            value={contrasena}
            onChangeText={setContrasena}
            placeholder="••••••••"
            secureTextEntry
            textContentType="password"
            autoComplete="password"
            onSubmitEditing={entrar}
          />
          {aviso ? <Text style={styles.error}>{aviso}</Text> : null}
          <Boton titulo="Entrar" variante="marino" onPress={entrar} cargando={enviando} estilo={{ marginTop: 8 }} />
        </View>
        <Text style={styles.pie}>Acceso solo para personal autorizado</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.marino },
  contenido: { flex: 1, padding: 24, justifyContent: 'center', gap: 28 },
  marca: { gap: 4 },
  titulo: { fontSize: 28, fontWeight: '800', color: colores.blanco },
  lema: { fontSize: 14, color: '#9FD9D1' },
  tarjeta: { backgroundColor: colores.blanco, borderRadius: 18, padding: 20, gap: 8 },
  encabezado: { fontSize: 19, fontWeight: '700', color: colores.marino, marginBottom: 6 },
  etiqueta: { fontSize: 12, fontWeight: '700', color: colores.gris, textTransform: 'uppercase', marginTop: 6 },
  campo: {
    minHeight: 50, borderRadius: 12, borderWidth: 1.5, borderColor: colores.borde,
    paddingHorizontal: 14, fontSize: 16, color: colores.texto,
  },
  error: { color: colores.paro, fontSize: 14, marginTop: 4 },
  pie: { textAlign: 'center', color: '#B9C7DA', fontSize: 12 },
});
