import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { addDays, fromDateKey, todayKey } from '@/domain/date';
import { de } from '@/i18n/de';
import { spacing, useColors } from '@/theme';

const dateFmt = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

export function dayLabel(date: string): string {
  const today = todayKey();
  if (date === today) return de.today.title;
  if (date === addDays(today, -1)) return de.today.yesterday;
  if (date === addDays(today, 1)) return de.today.tomorrow;
  return dateFmt.format(fromDateKey(date));
}

interface Props {
  date: string;
  onChange: (date: string) => void;
}

export function DayHeader({ date, onChange }: Props) {
  const c = useColors();
  const isToday = date === todayKey();

  return (
    <View style={styles.row}>
      <Pressable
        hitSlop={12}
        accessibilityLabel={de.today.prevDay}
        onPress={() => onChange(addDays(date, -1))}>
        <Ionicons name="chevron-back" size={24} color={c.text} />
      </Pressable>
      <Pressable
        style={styles.center}
        disabled={isToday}
        accessibilityLabel={isToday ? undefined : de.today.backToToday}
        onPress={() => onChange(todayKey())}>
        <Text style={[styles.title, { color: c.text }]}>{dayLabel(date)}</Text>
        <Text style={[styles.sub, { color: c.textMuted }]}>
          {isToday ? dateFmt.format(fromDateKey(date)) : de.today.backToToday}
        </Text>
      </Pressable>
      <Pressable
        hitSlop={12}
        accessibilityLabel={de.today.nextDay}
        onPress={() => onChange(addDays(date, 1))}>
        <Ionicons name="chevron-forward" size={24} color={c.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm },
  center: { alignItems: 'center', flex: 1 },
  title: { fontSize: 20, fontWeight: '700' },
  sub: { fontSize: 13 },
});
