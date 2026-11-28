import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { getGoalForDate } from '@/db/repositories/goals';
import { getEntriesForDate } from '@/db/repositories/logEntries';
import { goalToMacroTargets, sumMacros, ZERO_MACROS } from '@/domain/calc';
import type { LogEntry, Macros } from '@/domain/types';

interface DailySummary {
  entries: LogEntry[];
  totals: Macros;
  targets: Macros;
  loading: boolean;
  reload: () => Promise<void>;
}

/** Lädt Einträge und Ziel für einen Tag; lädt neu, sobald der Screen fokussiert wird. */
export function useDailySummary(date: string): DailySummary {
  const db = useSQLiteContext();
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [targets, setTargets] = useState<Macros>(ZERO_MACROS);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [e, goal] = await Promise.all([getEntriesForDate(db, date), getGoalForDate(db, date)]);
    setEntries(e);
    setTargets(goalToMacroTargets(goal));
    setLoading(false);
  }, [db, date]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { entries, totals: sumMacros(entries), targets, loading, reload };
}
