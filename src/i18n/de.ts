import type { Meal } from '@/domain/types';

/** Alle UI-Texte zentral. Keine Strings direkt in Komponenten. */
export const de = {
  app: {
    loading: 'Wird geladen …',
    dbError: 'Die Datenbank konnte nicht geöffnet werden.',
  },
  tabs: {
    today: 'Heute',
  },
  today: {
    title: 'Heute',
    yesterday: 'Gestern',
    tomorrow: 'Morgen',
    prevDay: 'Vorheriger Tag',
    nextDay: 'Nächster Tag',
    backToToday: 'Zu heute',
    kcalOf: (value: string, target: string) => `${value} / ${target} kcal`,
    remaining: (value: string) => `noch ${value} kcal`,
    over: (value: string) => `${value} kcal über dem Ziel`,
    empty: 'Noch nichts eingetragen.',
    add: 'Hinzufügen',
    seedDemo: 'Testdaten anlegen (nur Dev)',
    estimate: 'Schätzung',
  },
  macros: {
    kcal: 'Kalorien',
    protein: 'Eiweiß',
    carbs: 'Kohlenhydrate',
    fat: 'Fett',
  },
  meals: {
    breakfast: 'Frühstück',
    lunch: 'Mittagessen',
    dinner: 'Abendessen',
    snack: 'Snacks',
  } satisfies Record<Meal, string>,
  common: {
    cancel: 'Abbrechen',
    delete: 'Löschen',
    save: 'Speichern',
    retry: 'Erneut versuchen',
    error: 'Fehler',
  },
};
