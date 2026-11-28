import type { SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_GOAL } from '@/domain/calc';
import type { Goal } from '@/domain/types';

interface GoalRow {
  valid_from: string;
  kcal: number;
  protein_pct: number;
  carbs_pct: number;
  fat_pct: number;
}

/** Das Ziel, das an einem bestimmten Tag galt (oder der Standard). */
export async function getGoalForDate(db: SQLiteDatabase, date: string): Promise<Goal> {
  const row = await db.getFirstAsync<GoalRow>(
    `SELECT valid_from, kcal, protein_pct, carbs_pct, fat_pct
     FROM goals WHERE valid_from <= ? ORDER BY valid_from DESC LIMIT 1`,
    date,
  );
  if (!row) return DEFAULT_GOAL;
  return {
    validFrom: row.valid_from,
    kcal: row.kcal,
    proteinPct: row.protein_pct,
    carbsPct: row.carbs_pct,
    fatPct: row.fat_pct,
  };
}
