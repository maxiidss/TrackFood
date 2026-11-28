import { Pressable, StyleSheet, Text, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { sumMacros } from '@/domain/calc';
import { fmtGrams, fmtInt } from '@/domain/format';
import type { LogEntry, Meal } from '@/domain/types';
import { de } from '@/i18n/de';
import { spacing, useColors } from '@/theme';

import { Card } from './Card';

interface Props {
  meal: Meal;
  entries: LogEntry[];
  onPressEntry?: (entry: LogEntry) => void;
  onDeleteEntry?: (entry: LogEntry) => void;
}

export function MealSection({ meal, entries, onPressEntry, onDeleteEntry }: Props) {
  const c = useColors();
  if (entries.length === 0) return null;
  const total = sumMacros(entries);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: c.text }]}>{de.meals[meal]}</Text>
        <Text style={[styles.total, { color: c.textMuted }]}>{fmtInt(total.kcal)} kcal</Text>
      </View>
      {entries.map((e, i) => (
        <Swipeable
          key={e.id}
          friction={2}
          rightThreshold={40}
          overshootRight={false}
          renderRightActions={(_p, _t, methods) => (
            <Pressable
              accessibilityLabel={de.today.deleteAction}
              onPress={() => {
                methods.close();
                onDeleteEntry?.(e);
              }}
              style={[styles.deleteAction, { backgroundColor: c.danger }]}>
              <Text style={styles.deleteText}>{de.today.deleteAction}</Text>
            </Pressable>
          )}>
          <Pressable
            onPress={() => onPressEntry?.(e)}
            onLongPress={() => onDeleteEntry?.(e)}
            style={({ pressed }) => [
              styles.entry,
              { backgroundColor: c.card },
              i > 0 && { borderTopColor: c.border, borderTopWidth: StyleSheet.hairlineWidth },
              pressed && { opacity: 0.6 },
            ]}>
            <View style={styles.entryText}>
              <Text style={[styles.name, { color: c.text }]} numberOfLines={1}>
                {e.foodName}
              </Text>
              <Text style={[styles.sub, { color: c.textMuted }]}>
                {fmtGrams(e.grams)} · E {fmtInt(e.protein)} · K {fmtInt(e.carbs)} · F {fmtInt(e.fat)}
                {e.source === 'photo' ? (
                  <Text style={{ color: c.estimate }}>{` · ${de.today.estimate}`}</Text>
                ) : null}
              </Text>
            </View>
            <Text style={[styles.kcal, { color: c.text }]}>{fmtInt(e.kcal)}</Text>
          </Pressable>
        </Swipeable>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 0, paddingVertical: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingBottom: spacing.sm },
  title: { fontSize: 16, fontWeight: '700' },
  total: { fontSize: 14, fontVariant: ['tabular-nums'] },
  entry: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md },
  entryText: { flex: 1, gap: 2 },
  name: { fontSize: 15 },
  sub: { fontSize: 12, fontVariant: ['tabular-nums'] },
  kcal: { fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
  deleteAction: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.lg, marginLeft: spacing.sm },
  deleteText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
