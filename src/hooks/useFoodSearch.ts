import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { isAbort } from '@/api/http';
import { searchOpenFoodFacts } from '@/api/openFoodFacts';
import { searchUsda } from '@/api/usda';
import { getRecentFoods, searchLocalFoods } from '@/db/repositories/foods';
import type { Food, FoodDraft } from '@/domain/types';

export type RemoteState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; items: T[] }
  | { status: 'error' };

export interface FoodSearchResult {
  /** Ohne Suchbegriff: zuletzt verwendet; mit Suchbegriff: lokale Treffer */
  local: Food[];
  off: RemoteState<FoodDraft>;
  usda: RemoteState<FoodDraft>;
  isQueryActive: boolean;
}

const MIN_LEN = 2;
const DEBOUNCE_MS = 300;

type Done = { status: 'done'; items: FoodDraft[] } | { status: 'error' };

export function useFoodSearch(query: string, retryToken = 0): FoodSearchResult {
  const db = useSQLiteContext();
  const [local, setLocal] = useState<Food[]>([]);
  // Ergebnisse werden pro Anfrage-Schlüssel gespeichert; passt der Schlüssel nicht
  // zur aktuellen Anfrage, gilt die Quelle als "lädt".
  const [remote, setRemote] = useState<{ key: string; off?: Done; usda?: Done }>({ key: '' });
  const q = query.trim();
  const isQueryActive = q.length >= MIN_LEN;
  const requestKey = `${q}|${retryToken}`;

  // Lokal: sofort
  useEffect(() => {
    let cancelled = false;
    (isQueryActive ? searchLocalFoods(db, q) : getRecentFoods(db)).then((foods) => {
      if (!cancelled) setLocal(foods);
    });
    return () => {
      cancelled = true;
    };
  }, [db, q, isQueryActive]);

  // Remote: entprellt, alte Anfragen werden abgebrochen
  useEffect(() => {
    if (!isQueryActive) return;
    const controller = new AbortController();

    const timer = setTimeout(() => {
      const run = (fn: (q: string, s: AbortSignal) => Promise<FoodDraft[]>, field: 'off' | 'usda') =>
        fn(q, controller.signal)
          .then((items): Done => ({ status: 'done', items }))
          .catch((e): Done | null => (isAbort(e) ? null : { status: 'error' }))
          .then((result) => {
            if (!result || controller.signal.aborted) return;
            setRemote((prev) =>
              prev.key === requestKey ? { ...prev, [field]: result } : { key: requestKey, [field]: result },
            );
          });
      run(searchOpenFoodFacts, 'off');
      run(searchUsda, 'usda');
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, isQueryActive, requestKey]);

  const stateFor = (field: 'off' | 'usda'): RemoteState<FoodDraft> => {
    if (!isQueryActive) return { status: 'idle' };
    if (remote.key !== requestKey) return { status: 'loading' };
    return remote[field] ?? { status: 'loading' };
  };

  return { local, off: stateFor('off'), usda: stateFor('usda'), isQueryActive };
}
