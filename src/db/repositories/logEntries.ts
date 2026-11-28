import type { SQLiteDatabase } from 'expo-sqlite';

import { macrosForGrams } from '@/domain/calc';
import type { EntrySource, Food, LogEntry, Meal } from '@/domain/types';

interface LogEntryRow {
  id: number;
  date: string;
  meal: Meal;
  food_id: number;
  food_name: string;
  grams: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  source: EntrySource;
  confidence: number | null;
}

function mapRow(r: LogEntryRow): LogEntry {
  return {
    id: r.id,
    date: r.date,
    meal: r.meal,
    foodId: r.food_id,
    foodName: r.food_name,
    grams: r.grams,
    kcal: r.kcal,
    protein: r.protein,
    carbs: r.carbs,
    fat: r.fat,
    source: r.source,
    confidence: r.confidence,
  };
}

export async function getEntriesForDate(db: SQLiteDatabase, date: string): Promise<LogEntry[]> {
  const rows = await db.getAllAsync<LogEntryRow>(
    `SELECT e.id, e.date, e.meal, e.food_id, f.name AS food_name, e.grams,
            e.kcal, e.protein, e.carbs, e.fat, e.source, e.confidence
     FROM log_entries e JOIN foods f ON f.id = e.food_id
     WHERE e.date = ? ORDER BY e.created_at, e.id`,
    date,
  );
  return rows.map(mapRow);
}

export async function getEntry(db: SQLiteDatabase, id: number): Promise<LogEntry | null> {
  const row = await db.getFirstAsync<LogEntryRow>(
    `SELECT e.id, e.date, e.meal, e.food_id, f.name AS food_name, e.grams,
            e.kcal, e.protein, e.carbs, e.fat, e.source, e.confidence
     FROM log_entries e JOIN foods f ON f.id = e.food_id WHERE e.id = ?`,
    id,
  );
  return row ? mapRow(row) : null;
}

export interface NewEntry {
  date: string;
  meal: Meal;
  food: Food;
  grams: number;
  source?: EntrySource;
  confidence?: number | null;
}

/** Legt einen Eintrag an. Kalorien/Makros werden als Snapshot gespeichert. */
export async function addEntry(db: SQLiteDatabase, e: NewEntry): Promise<number> {
  const m = macrosForGrams(e.food, e.grams);
  const res = await db.runAsync(
    `INSERT INTO log_entries (date, meal, food_id, grams, kcal, protein, carbs, fat, source, confidence)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    e.date, e.meal, e.food.id, e.grams, m.kcal, m.protein, m.carbs, m.fat,
    e.source ?? 'manual', e.confidence ?? null,
  );
  await db.runAsync(`UPDATE foods SET last_used_at = datetime('now') WHERE id = ?`, e.food.id);
  return res.lastInsertRowId;
}

/** Ändert Menge/Mahlzeit; der Snapshot wird mit den aktuellen Food-Werten neu berechnet. */
export async function updateEntry(
  db: SQLiteDatabase,
  id: number,
  food: Food,
  grams: number,
  meal: Meal,
): Promise<void> {
  const m = macrosForGrams(food, grams);
  await db.runAsync(
    `UPDATE log_entries SET grams = ?, meal = ?, kcal = ?, protein = ?, carbs = ?, fat = ? WHERE id = ?`,
    grams, meal, m.kcal, m.protein, m.carbs, m.fat, id,
  );
}

export async function deleteEntry(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM log_entries WHERE id = ?', id);
}
