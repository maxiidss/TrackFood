import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fmtInt } from '@/domain/format';
import type { FoodSource } from '@/domain/types';
import { de } from '@/i18n/de';
import { radius, spacing, useColors } from '@/theme';

interface Props {
  name: string;
  brand: string | null;
  kcal100g: number;
  source: FoodSource;
  onPress: () => void;
  disabled?: boolean;
}

export function FoodListItem({ name, brand, kcal100g, source, onPress, disabled }: Props) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: c.card, borderBottomColor: c.border },
        (pressed || disabled) && { opacity: 0.6 },
      ]}>
      <View style={styles.text}>
        <Text style={[styles.name, { color: c.text }]} numberOfLines={2}>
          {name}
        </Text>
        <Text style={[styles.sub, { color: c.textMuted }]} numberOfLines={1}>
          {[brand, de.search.per100g(fmtInt(kcal100g))].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <Text style={[styles.badge, { color: c.textMuted, borderColor: c.border }]}>
        {de.search.sourceBadge[source]}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1, gap: 2 },
  name: { fontSize: 15 },
  sub: { fontSize: 12 },
  badge: {
    fontSize: 10,
    fontWeight: '600',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
    overflow: 'hidden',
  },
});
