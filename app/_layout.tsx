import * as Notifications from 'expo-notifications';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { rescheduleAll, requestNotificationPermission, ensureChannels } from '../services/notifications';
import { loadState, useAppState } from '../services/storage';
import { colors } from '../theme';

export default function RootLayout() {
  const { loaded, settings } = useAppState();
  const router = useRouter();

  useEffect(() => {
    void loadState();
    void ensureChannels();
  }, []);

  // Reprograma avisos y alarma cada vez que cambian los ajustes.
  useEffect(() => {
    if (!loaded) return;
    void (async () => {
      const ok = await requestNotificationPermission();
      if (ok) await rescheduleAll(settings);
    })();
  }, [loaded, settings]);

  // Tocar la notificación de alarma abre la pantalla de despertar.
  useEffect(() => {
    const open = (r: Notifications.NotificationResponse | null) => {
      if (r?.notification.request.content.data?.type === 'alarm') router.push('/ring');
    };
    open(Notifications.getLastNotificationResponse());
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [router]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="sleep" options={{ gestureEnabled: false, animation: 'fade' }} />
        <Stack.Screen name="ring" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
