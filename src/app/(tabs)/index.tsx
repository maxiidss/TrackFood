import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DailySummaryCard } from '@/components/DailySummaryCard';
import { DayHeader } from '@/components/DayHeader';
import { MealSection } from '@/components/MealSection';
import { deleteEntry } from '@/db/repositories/logEntries';
import { todayKey } from '@/domain/date';
import { type LogEntry, MEALS } from '@/domain/types';
import { useDailySummary } from '@/hooks/useDailySummary';
import { de } from '@/i18n/de';
import { radius, spacing, useColors } from '@/theme';

export default function TodayScreen() {
  const c = useColors();
  const db = useSQLiteContext();
  const [date, setDate] = useState(todayKey());
  const { entries, totals, targets, loading, reload } = useDailySummary(date);

  function editEntry(e: LogEntry) {
    router.push({
      pathname: '/log/[foodId]',
      params: { foodId: String(e.foodId), entryId: String(e.id), date: e.date },
    });
  }

  function confirmDelete(e: LogEntry) {
    Alert.alert(de.amount.deleteTitle, de.amount.deleteMessage(e.foodName), [
      { text: de.common.cancel, style: 'cancel' },
      {
        text: de.common.delete,
        style: 'destructive',
        onPress: async () => {
          await deleteEntry(db, e.id);
          await reload();
        },
      },
    ]);
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: c.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <DayHeader date={date} onChange={setDate} />
        <DailySummaryCard totals={totals} targets={targets} />

        {!loading && entries.length === 0 ? (
          <Text style={[styles.empty, { color: c.textMuted }]}>{de.today.empty}</Text>
        ) : null}

        {MEALS.map((meal) => (
          <MealSection
            key={meal}
            meal={meal}
            entries={entries.filter((e) => e.meal === meal)}
            onPressEntry={editEntry}
            onDeleteEntry={confirmDelete}
          />
        ))}

      </ScrollView>

      <View pointerEvents="box-none" style={styles.fabWrap}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={de.today.add}
          onPress={() => router.push({ pathname: '/log/search', params: { date } })}
          style={({ pressed }) => [styles.fab, { backgroundColor: c.primary, opacity: pressed ? 0.8 : 1 }]}>
          <Ionicons name="add" size={22} color={c.onPrimary} />
          <Text style={[styles.fabText, { color: c.onPrimary }]}>{de.today.add}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: 96 },
  empty: { textAlign: 'center', paddingVertical: spacing.xl, fontSize: 15 },
  fabWrap: { position: 'absolute', right: spacing.lg, bottom: spacing.lg },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg * 2,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  fabText: { fontSize: 16, fontWeight: '600' },
});
