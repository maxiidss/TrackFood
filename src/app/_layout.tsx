import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { Suspense } from 'react';
import { ActivityIndicator, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { DB_NAME } from '@/db/client';
import { migrate } from '@/db/migrations';
import { de } from '@/i18n/de';
import { useColors } from '@/theme';

function Loading() {
  const c = useColors();
  return (
    <View style={[styles.center, { backgroundColor: c.background }]}>
      <ActivityIndicator color={c.primary} />
      <Text style={{ color: c.textMuted }}>{de.app.loading}</Text>
    </View>
  );
}

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = useColors();

  return (
    <GestureHandlerRootView style={styles.flex}>
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Suspense fallback={<Loading />}>
        <SQLiteProvider databaseName={DB_NAME} onInit={migrate} useSuspense>
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: c.card },
              headerTintColor: c.text,
              contentStyle: { backgroundColor: c.background },
              headerBackButtonDisplayMode: 'minimal',
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="log/search" />
            <Stack.Screen name="log/[foodId]" />
          </Stack>
        </SQLiteProvider>
      </Suspense>
    </ThemeProvider>
    </GestureHandlerRootView>
  );
}

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.center}>
      <Text style={styles.errTitle}>{de.app.dbError}</Text>
      <Text style={styles.errMsg}>{error.message}</Text>
      <Text style={styles.retry} onPress={retry}>
        {de.common.retry}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  errTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  errMsg: { fontSize: 13, color: '#888', textAlign: 'center' },
  retry: { fontSize: 16, color: '#2E7D5B', fontWeight: '600', padding: 8 },
});
