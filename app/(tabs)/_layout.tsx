import { Tabs } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { colors } from '../../theme';

const icon = (e: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{e}</Text>;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bgDeep,
          borderTopColor: 'rgba(183,156,232,0.2)',
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textDim,
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Sueño', tabBarIcon: icon('🌙') }} />
      <Tabs.Screen name="music" options={{ title: 'Sonidos', tabBarIcon: icon('🎧') }} />
      <Tabs.Screen name="charts" options={{ title: 'Registros', tabBarIcon: icon('📈') }} />
      <Tabs.Screen name="factors" options={{ title: 'Hábitos', tabBarIcon: icon('🧩') }} />
    </Tabs>
  );
}
