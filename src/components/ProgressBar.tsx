import { StyleSheet, Text, View } from 'react-native';

import { progress } from '@/domain/calc';
import { fmtInt } from '@/domain/format';
import { radius, spacing, useColors } from '@/theme';

interface Props {
  label: string;
  value: number;
  target: number;
  unit: string;
  color: string;
  height?: number;
}

export function ProgressBar({ label, value, target, unit, color, height = 10 }: Props) {
  const c = useColors();
  const { ratio, over } = progress(value, target);
  const barColor = over ? c.danger : color;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: Math.round(target), now: Math.round(value) }}
      style={styles.wrap}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: c.text }]}>{label}</Text>
        <Text style={[styles.value, { color: over ? c.danger : c.textMuted }]}>
          {fmtInt(value)} / {fmtInt(target)} {unit}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: c.track, height, borderRadius: height / 2 }]}>
        <View
          style={{
            width: `${ratio * 100}%`,
            height,
            borderRadius: height / 2,
            backgroundColor: barColor,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  label: { fontSize: 14, fontWeight: '600' },
  value: { fontSize: 13, fontVariant: ['tabular-nums'] },
  track: { overflow: 'hidden', borderRadius: radius.sm },
});
