// src/app/_layout.tsx
import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold, useFonts } from '@expo-google-fonts/geist';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Screen } from '@/components/ui/Screen';
import { ErrorState } from '@/components/ui/States';
import { AuthProvider, useAuth } from '@/features/auth/AuthContext';
import { useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

function Routes() {
  const { user, ready, offline, retry } = useAuth();
  const [fonts] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold });

  useEffect(() => { if (ready && fonts) SplashScreen.hideAsync(); }, [ready, fonts]);
  if (!ready || !fonts) return null;
  if (offline) {
    return (
      <Screen title="NetMate">
        <ErrorState message="Cannot reach the server. Check your connection and try again." onRetry={retry} />
      </Screen>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!user}><Stack.Screen name="(auth)" /></Stack.Protected>
      <Stack.Protected guard={!!user && !user.verified}><Stack.Screen name="verify-email" /></Stack.Protected>
      <Stack.Protected guard={!!user?.verified}><Stack.Screen name="(app)" /></Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const { dark } = useTheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={dark ? DarkTheme : DefaultTheme}>
        <AuthProvider><Routes /></AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
