import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';

import { FoodListItem } from '@/components/FoodListItem';
import { upsertFood } from '@/db/repositories/foods';
import { todayKey } from '@/domain/date';
import type { Food, FoodDraft } from '@/domain/types';
import { type RemoteState, useFoodSearch } from '@/hooks/useFoodSearch';
import { de } from '@/i18n/de';
import { radius, spacing, useColors } from '@/theme';

type Item = { kind: 'local'; food: Food } | { kind: 'remote'; draft: FoodDraft };

interface Section {
  key: 'local' | 'off' | 'usda';
  title: string;
  data: Item[];
  state?: RemoteState<FoodDraft>;
}

const keyOf = (source: string, sourceId: string | null) => `${source}:${sourceId}`;

export default function SearchScreen() {
  const c = useColors();
  const db = useSQLiteContext();
  const params = useLocalSearchParams<{ date?: string; meal?: string }>();
  const date = params.date ?? todayKey();
  const [query, setQuery] = useState('');
  const [retry, setRetry] = useState(0);
  const [opening, setOpening] = useState<string | null>(null);
  const { local, off, usda, isQueryActive } = useFoodSearch(query, retry);

  const sections = useMemo<Section[]>(() => {
    const localKeys = new Set(local.map((f) => keyOf(f.source, f.sourceId)));
    const remoteItems = (s: RemoteState<FoodDraft>): Item[] =>
      s.status === 'done'
        ? s.items
            .filter((d) => !localKeys.has(keyOf(d.source, d.sourceId)))
            .map((draft) => ({ kind: 'remote', draft }))
        : [];

    const result: Section[] = [];
    if (local.length > 0) {
      result.push({
        key: 'local',
        title: isQueryActive ? de.search.sectionLocal : de.search.sectionRecent,
        data: local.map((food) => ({ kind: 'local', food })),
      });
    }
    if (isQueryActive) {
      result.push({ key: 'off', title: de.search.sectionOff, data: remoteItems(off), state: off });
      result.push({ key: 'usda', title: de.search.sectionUsda, data: remoteItems(usda), state: usda });
    }
    return result;
  }, [local, off, usda, isQueryActive]);

  async function openItem(item: Item) {
    const k = item.kind === 'local' ? `l${item.food.id}` : keyOf(item.draft.source, item.draft.sourceId);
    if (opening) return;
    setOpening(k);
    try {
      const food = item.kind === 'local' ? item.food : await upsertFood(db, item.draft);
      router.push({
        pathname: '/log/[foodId]',
        params: { foodId: String(food.id), date, ...(params.meal ? { meal: params.meal } : {}) },
      });
    } catch (e) {
      Alert.alert(de.common.error, e instanceof Error ? e.message : String(e));
    } finally {
      setOpening(null);
    }
  }

  function renderFooter(section: Section) {
    const s = section.state;
    if (!s) return null;
    let content: React.ReactNode = null;
    if (s.status === 'loading') {
      content = <ActivityIndicator color={c.textMuted} />;
    } else if (s.status === 'error') {
      content = (
        <Pressable onPress={() => setRetry((r) => r + 1)}>
          <Text style={[styles.status, { color: c.danger }]}>
            {section.key === 'off' ? de.search.errorOff : de.search.errorUsda} {de.search.tapToRetry}
          </Text>
        </Pressable>
      );
    } else if (s.status === 'done' && section.data.length === 0) {
      content = <Text style={[styles.status, { color: c.textMuted }]}>{de.search.noResults}</Text>;
    }
    return content ? <View style={styles.footer}>{content}</View> : null;
  }

  return (
    <View style={[styles.flex, { backgroundColor: c.background }]}>
      <Stack.Screen options={{ title: de.search.title }} />
      <View style={[styles.searchBox, { backgroundColor: c.card, borderColor: c.border }]}>
        <Ionicons name="search" size={18} color={c.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={de.search.placeholder}
          placeholderTextColor={c.textMuted}
          style={[styles.input, { color: c.text }]}
          autoFocus
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      <SectionList
        sections={sections}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(item) =>
          item.kind === 'local' ? `l${item.food.id}` : keyOf(item.draft.source, item.draft.sourceId)
        }
        renderSectionHeader={({ section }) => (
          <Text style={[styles.sectionTitle, { color: c.textMuted, backgroundColor: c.background }]}>
            {section.title}
          </Text>
        )}
        renderSectionFooter={({ section }) => renderFooter(section)}
        renderItem={({ item }) => {
          const f = item.kind === 'local' ? item.food : item.draft;
          return (
            <FoodListItem
              name={f.name}
              brand={f.brand}
              kcal100g={f.kcal100g}
              source={f.source}
              disabled={opening != null}
              onPress={() => openItem(item)}
            />
          );
        }}
        ListEmptyComponent={
          <Text style={[styles.hint, { color: c.textMuted }]}>
            {isQueryActive ? de.search.noResults : de.search.hint}
          </Text>
        }
        stickySectionHeadersEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    margin: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: { flex: 1, fontSize: 16, paddingVertical: spacing.md },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  footer: { padding: spacing.lg, alignItems: 'center' },
  status: { fontSize: 13, textAlign: 'center' },
  hint: { textAlign: 'center', padding: spacing.xl, fontSize: 15 },
});
