import { StyleSheet, Text, View } from 'react-native';

import { fmtInt } from '@/domain/format';
import type { Macros } from '@/domain/types';
import { de } from '@/i18n/de';
import { spacing, useColors } from '@/theme';

import { Card } from './Card';
import { ProgressBar } from './ProgressBar';

interface Props {
  totals: Macros;
  targets: Macros;
}

export function DailySummaryCard({ totals, targets }: Props) {
  const c = useColors();
  const rest = targets.kcal - totals.kcal;

  return (
    <Card>
      <View style={styles.kcalHeader}>
        <Text style={[styles.kcalBig, { color: c.text }]}>
          {de.today.kcalOf(fmtInt(totals.kcal), fmtInt(targets.kcal))}
        </Text>
        <Text style={[styles.rest, { color: rest < 0 ? c.danger : c.textMuted }]}>
          {rest >= 0 ? de.today.remaining(fmtInt(rest)) : de.today.over(fmtInt(-rest))}
        </Text>
      </View>
      <ProgressBar
        label={de.macros.kcal}
        value={totals.kcal}
        target={targets.kcal}
        unit="kcal"
        color={c.kcal}
        height={14}
      />
      <View style={styles.macros}>
        <ProgressBar label={de.macros.protein} value={totals.protein} target={targets.protein} unit="g" color={c.protein} />
        <ProgressBar label={de.macros.carbs} value={totals.carbs} target={targets.carbs} unit="g" color={c.carbs} />
        <ProgressBar label={de.macros.fat} value={totals.fat} target={targets.fat} unit="g" color={c.fat} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  kcalHeader: { gap: 2 },
  kcalBig: { fontSize: 24, fontWeight: '700', fontVariant: ['tabular-nums'] },
  rest: { fontSize: 14 },
  macros: { gap: spacing.md, marginTop: spacing.xs },
});
