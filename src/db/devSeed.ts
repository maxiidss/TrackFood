import type { SQLiteDatabase } from 'expo-sqlite';

import type { FoodDraft, Meal } from '@/domain/types';

import { upsertFood } from './repositories/foods';
import { addEntry } from './repositories/logEntries';

/** Nur für die Entwicklung: legt ein paar Beispieleinträge für einen Tag an. */
const SAMPLES: { meal: Meal; grams: number; food: Omit<FoodDraft, 'source' | 'micros'> }[] = [
  { meal: 'breakfast', grams: 60, food: { sourceId: 'dev-oats', name: 'Haferflocken', brand: null, kcal100g: 372, protein100g: 13.5, carbs100g: 58.7, fat100g: 7, fiber100g: 10, sugar100g: 0.7, satFat100g: 1.3, salt100g: 0, defaultServingG: 50 } },
  { meal: 'breakfast', grams: 200, food: { sourceId: 'dev-milk', name: 'Milch 1,5 %', brand: null, kcal100g: 47, protein100g: 3.4, carbs100g: 4.8, fat100g: 1.5, fiber100g: 0, sugar100g: 4.8, satFat100g: 1, salt100g: 0.1, defaultServingG: 200 } },
  { meal: 'lunch', grams: 150, food: { sourceId: 'dev-chicken', name: 'Hähnchenbrust, gegart', brand: null, kcal100g: 165, protein100g: 31, carbs100g: 0, fat100g: 3.6, fiber100g: 0, sugar100g: 0, satFat100g: 1, salt100g: 0.2, defaultServingG: 150 } },
  { meal: 'lunch', grams: 180, food: { sourceId: 'dev-rice', name: 'Reis, gekocht', brand: null, kcal100g: 130, protein100g: 2.7, carbs100g: 28, fat100g: 0.3, fiber100g: 0.4, sugar100g: 0.1, satFat100g: 0.1, salt100g: 0, defaultServingG: 180 } },
  { meal: 'snack', grams: 120, food: { sourceId: 'dev-apple', name: 'Apfel', brand: null, kcal100g: 52, protein100g: 0.3, carbs100g: 14, fat100g: 0.2, fiber100g: 2.4, sugar100g: 10, satFat100g: 0, salt100g: 0, defaultServingG: 120 } },
];

export async function seedDemoDay(db: SQLiteDatabase, date: string): Promise<void> {
  for (const s of SAMPLES) {
    const food = await upsertFood(db, { ...s.food, source: 'custom', micros: {} });
    await addEntry(db, { date, meal: s.meal, food, grams: s.grams });
  }
}
