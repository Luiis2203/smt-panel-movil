// Layout raíz: provee la sesión y decide qué pantallas están disponibles.
// Stack.Protected bloquea las pantallas de paros si no hay sesión, y el inicio de sesión si ya la hay.
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { colores } from '@/constants/tema';
import { AuthProvider, useAuth } from '@/context/AuthContext';

function Navegacion() {
  const { perfil, cargando } = useAuth();

  if (cargando) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.marino }}>
        <ActivityIndicator size="large" color={colores.blanco} />
      </View>
    );
  }

  const conSesion = perfil !== null;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colores.marino },
        headerTintColor: colores.blanco,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colores.fondo },
      }}>
      <Stack.Protected guard={conSesion}>
        <Stack.Screen name="index" options={{ title: 'Paros' }} />
        <Stack.Screen name="reportar" options={{ title: 'Reportar paro' }} />
        <Stack.Screen name="paro/[id]" options={{ title: 'Detalle del paro' }} />
      </Stack.Protected>
      <Stack.Protected guard={!conSesion}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Navegacion />
    </AuthProvider>
  );
}
