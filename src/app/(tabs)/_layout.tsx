import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';

import { de } from '@/i18n/de';
import { useColors } from '@/theme';

export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: de.tabs.today,
          tabBarIcon: ({ color, size }) => <Ionicons name="today-outline" color={String(color)} size={size} />,
        }}
      />
    </Tabs>
  );
}
