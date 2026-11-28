import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Card } from '@/components/Card';
import { getFood } from '@/db/repositories/foods';
import { addEntry, deleteEntry, getEntry, updateEntry } from '@/db/repositories/logEntries';
import { macrosForGrams } from '@/domain/calc';
import { todayKey } from '@/domain/date';
import { fmt1, fmtInt, parseDecimal } from '@/domain/format';
import { defaultMealFor, isMeal } from '@/domain/meal';
import { type Food, type Meal, MEALS } from '@/domain/types';
import { de } from '@/i18n/de';
import { radius, spacing, useColors } from '@/theme';

const QUICK_GRAMS = [50, 100, 150, 200];
const MAX_GRAMS = 5000;

export default function AmountScreen() {
  const c = useColors();
  const db = useSQLiteContext();
  const params = useLocalSearchParams<{ foodId: string; date?: string; meal?: string; entryId?: string }>();
  const entryId = params.entryId ? Number(params.entryId) : null;
  const isEdit = entryId != null;

  const [food, setFood] = useState<Food | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [gramsText, setGramsText] = useState('');
  const [meal, setMeal] = useState<Meal>(isMeal(params.meal) ? params.meal : defaultMealFor());
  const [date, setDate] = useState(params.date ?? todayKey());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const f = await getFood(db, Number(params.foodId));
      if (!f) {
        setNotFound(true);
        return;
      }
      setFood(f);
      if (entryId != null) {
        const e = await getEntry(db, entryId);
        if (e) {
          setGramsText(String(e.grams).replace('.', ','));
          setMeal(e.meal);
          setDate(e.date);
        }
      } else {
        setGramsText(String(f.defaultServingG ?? 100).replace('.', ','));
      }
    })();
  }, [db, params.foodId, entryId]);

  if (notFound) {
    return (
      <View style={[styles.center, { backgroundColor: c.background }]}>
        <Text style={{ color: c.text }}>{de.amount.notFound}</Text>
      </View>
    );
  }
  if (!food) {
    return (
      <View style={[styles.center, { backgroundColor: c.background }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    );
  }

  const grams = parseDecimal(gramsText);
  const valid = Number.isFinite(grams) && grams > 0 && grams <= MAX_GRAMS;
  const preview = macrosForGrams(food, valid ? grams : 0);

  async function save() {
    if (!valid || !food || saving) return;
    setSaving(true);
    try {
      if (isEdit) await updateEntry(db, entryId!, food, grams, meal);
      else await addEntry(db, { date, meal, food, grams });
      router.dismissTo('/');
    } catch (e) {
      setSaving(false);
      Alert.alert(de.common.error, e instanceof Error ? e.message : String(e));
    }
  }

  function confirmDelete() {
    Alert.alert(de.amount.deleteTitle, de.amount.deleteMessage(food!.name), [
      { text: de.common.cancel, style: 'cancel' },
      {
        text: de.common.delete,
        style: 'destructive',
        onPress: async () => {
          await deleteEntry(db, entryId!);
          router.back();
        },
      },
    ]);
  }

  const chips: { label: string; grams: number }[] = [
    ...(food.defaultServingG
      ? [{ label: de.amount.portion(fmtInt(food.defaultServingG)), grams: food.defaultServingG }]
      : []),
    ...QUICK_GRAMS.filter((g) => g !== food.defaultServingG).map((g) => ({ label: `${g} g`, grams: g })),
  ];

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: c.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}>
      <Stack.Screen options={{ title: isEdit ? de.amount.titleEdit : de.amount.title }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View>
          <Text style={[styles.foodName, { color: c.text }]}>{food.name}</Text>
          <Text style={[styles.muted, { color: c.textMuted }]}>
            {[food.brand, de.search.per100g(fmtInt(food.kcal100g)), de.search.sourceBadge[food.source]]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </View>

        <Card>
          <Text style={[styles.label, { color: c.text }]}>{de.amount.quantity}</Text>
          <View style={[styles.inputRow, { borderColor: valid ? c.border : c.danger }]}>
            <TextInput
              value={gramsText}
              onChangeText={setGramsText}
              keyboardType="decimal-pad"
              selectTextOnFocus
              style={[styles.input, { color: c.text }]}
              accessibilityLabel={de.amount.quantity}
            />
            <Text style={[styles.unit, { color: c.textMuted }]}>g</Text>
          </View>
          {!valid ? (
            <Text style={[styles.muted, { color: c.danger }]}>{de.amount.invalid(MAX_GRAMS)}</Text>
          ) : null}
          <View style={styles.chips}>
            {chips.map((chip) => (
              <Pressable
                key={chip.label}
                onPress={() => setGramsText(String(chip.grams).replace('.', ','))}
                style={[styles.chip, { borderColor: c.border, backgroundColor: c.background }]}>
                <Text style={{ color: c.text, fontSize: 13 }}>{chip.label}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card>
          <Text style={[styles.label, { color: c.text }]}>{de.amount.meal}</Text>
          <View style={styles.segment}>
            {MEALS.map((m) => {
              const active = m === meal;
              return (
                <Pressable
                  key={m}
                  onPress={() => setMeal(m)}
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.segItem,
                    { borderColor: active ? c.primary : c.border, backgroundColor: active ? c.primary : c.card },
                  ]}>
                  <Text style={{ color: active ? c.onPrimary : c.text, fontSize: 13, fontWeight: '600' }}>
                    {de.meals[m]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card>
          <Text style={[styles.label, { color: c.text }]}>{de.amount.preview}</Text>
          <View style={styles.previewRow}>
            <PreviewValue label={de.macros.kcal} value={fmtInt(preview.kcal)} unit="kcal" color={c.kcal} />
            <PreviewValue label={de.macros.protein} value={fmt1(preview.protein)} unit="g" color={c.protein} />
            <PreviewValue label={de.macros.carbs} value={fmt1(preview.carbs)} unit="g" color={c.carbs} />
            <PreviewValue label={de.macros.fat} value={fmt1(preview.fat)} unit="g" color={c.fat} />
          </View>
        </Card>

        <Pressable
          onPress={save}
          disabled={!valid || saving}
          style={[styles.primaryBtn, { backgroundColor: c.primary, opacity: !valid || saving ? 0.5 : 1 }]}>
          <Text style={[styles.primaryText, { color: c.onPrimary }]}>{de.common.save}</Text>
        </Pressable>

        {isEdit ? (
          <Pressable onPress={confirmDelete} style={styles.deleteBtn}>
            <Text style={{ color: c.danger, fontSize: 15, fontWeight: '600' }}>{de.amount.deleteEntry}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function PreviewValue({ label, value, unit, color }: { label: string; value: string; unit: string; color: string }) {
  const c = useColors();
  return (
    <View style={styles.previewItem}>
      <Text style={[styles.previewValue, { color }]}>
        {value}
        <Text style={[styles.previewUnit, { color: c.textMuted }]}> {unit}</Text>
      </Text>
      <Text style={[styles.previewLabel, { color: c.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl * 2 },
  foodName: { fontSize: 20, fontWeight: '700' },
  muted: { fontSize: 13 },
  label: { fontSize: 14, fontWeight: '600' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  input: { flex: 1, fontSize: 28, fontWeight: '600', paddingVertical: spacing.sm, fontVariant: ['tabular-nums'] },
  unit: { fontSize: 18 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: 6 },
  segment: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  segItem: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  previewRow: { flexDirection: 'row', justifyContent: 'space-between' },
  previewItem: { alignItems: 'center', flex: 1 },
  previewValue: { fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  previewUnit: { fontSize: 12, fontWeight: '400' },
  previewLabel: { fontSize: 11, marginTop: 2 },
  primaryBtn: { borderRadius: radius.md, paddingVertical: spacing.lg, alignItems: 'center', marginTop: spacing.sm },
  primaryText: { fontSize: 16, fontWeight: '700' },
  deleteBtn: { alignItems: 'center', paddingVertical: spacing.md },
});
