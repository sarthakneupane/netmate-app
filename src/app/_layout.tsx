// src/app/_layout.tsx
import { Alata_400Regular } from '@expo-google-fonts/alata';
import { InstrumentSans_400Regular, InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans';
import { RedHatMono_500Medium } from '@expo-google-fonts/red-hat-mono';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { Screen } from '@/components/ui/Screen';
import { ErrorState } from '@/components/ui/States';
import { ToastHost } from '@/components/ui/ToastHost';
import { AuthProvider, useAuth } from '@/features/auth/AuthContext';
import Login from './(auth)/login';
import { useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

function Routes() {
  const { user, ready, offline, retry, fingerprint } = useAuth();
  const [fonts] = useFonts({ Alata_400Regular, InstrumentSans_400Regular, InstrumentSans_600SemiBold, RedHatMono_500Medium });

  useEffect(() => { if (ready && fonts) SplashScreen.hideAsync(); }, [ready, fonts]);
  if (!ready || !fonts) return null;
  // Instead of the app, so no screen or sheet is left underneath.
  if (fingerprint.locked) return <Login />;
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
      <KeyboardProvider>
        <ThemeProvider value={dark ? DarkTheme : DefaultTheme}>
          <AuthProvider><Routes /></AuthProvider>
          <ToastHost />
          <StatusBar style={dark ? 'light' : 'dark'} />
        </ThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
