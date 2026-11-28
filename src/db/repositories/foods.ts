import type { SQLiteDatabase } from 'expo-sqlite';

import type { Food, FoodDraft, FoodSource } from '@/domain/types';

interface FoodRow {
  id: number;
  source: FoodSource;
  source_id: string | null;
  name: string;
  brand: string | null;
  kcal_100g: number;
  protein_100g: number;
  carbs_100g: number;
  fat_100g: number;
  fiber_100g: number | null;
  sugar_100g: number | null;
  sat_fat_100g: number | null;
  salt_100g: number | null;
  default_serving_g: number | null;
}

function mapRow(r: FoodRow): Food {
  return {
    id: r.id,
    source: r.source,
    sourceId: r.source_id,
    name: r.name,
    brand: r.brand,
    kcal100g: r.kcal_100g,
    protein100g: r.protein_100g,
    carbs100g: r.carbs_100g,
    fat100g: r.fat_100g,
    fiber100g: r.fiber_100g,
    sugar100g: r.sugar_100g,
    satFat100g: r.sat_fat_100g,
    salt100g: r.salt_100g,
    defaultServingG: r.default_serving_g,
  };
}

export async function getFood(db: SQLiteDatabase, id: number): Promise<Food | null> {
  const row = await db.getFirstAsync<FoodRow>('SELECT * FROM foods WHERE id = ?', id);
  return row ? mapRow(row) : null;
}

export async function getRecentFoods(db: SQLiteDatabase, limit = 20): Promise<Food[]> {
  const rows = await db.getAllAsync<FoodRow>(
    'SELECT * FROM foods WHERE last_used_at IS NOT NULL ORDER BY last_used_at DESC LIMIT ?',
    limit,
  );
  return rows.map(mapRow);
}

export async function searchLocalFoods(db: SQLiteDatabase, query: string, limit = 10): Promise<Food[]> {
  const like = `%${query.trim().replace(/[%_]/g, '')}%`;
  const rows = await db.getAllAsync<FoodRow>(
    `SELECT * FROM foods WHERE name LIKE ? OR brand LIKE ?
     ORDER BY last_used_at IS NULL, last_used_at DESC LIMIT ?`,
    like, like, limit,
  );
  return rows.map(mapRow);
}

/**
 * Speichert ein Lebensmittel aus einer externen Quelle (oder aktualisiert es)
 * inkl. Mikronährstoffe und gibt die lokale Version zurück.
 */
export async function upsertFood(db: SQLiteDatabase, draft: FoodDraft): Promise<Food> {
  let id: number | null = null;
  await db.withTransactionAsync(async () => {
    const existing =
      draft.sourceId != null
        ? await db.getFirstAsync<{ id: number }>(
            'SELECT id FROM foods WHERE source = ? AND source_id = ?',
            draft.source, draft.sourceId,
          )
        : null;

    const values = [
      draft.name, draft.brand, draft.kcal100g, draft.protein100g, draft.carbs100g, draft.fat100g,
      draft.fiber100g, draft.sugar100g, draft.satFat100g, draft.salt100g, draft.defaultServingG,
    ];

    if (existing) {
      id = existing.id;
      await db.runAsync(
        `UPDATE foods SET name = ?, brand = ?, kcal_100g = ?, protein_100g = ?, carbs_100g = ?, fat_100g = ?,
           fiber_100g = ?, sugar_100g = ?, sat_fat_100g = ?, salt_100g = ?, default_serving_g = ?,
           updated_at = datetime('now')
         WHERE id = ?`,
        ...values, id,
      );
      await db.runAsync('DELETE FROM food_nutrients WHERE food_id = ?', id);
    } else {
      const res = await db.runAsync(
        `INSERT INTO foods (name, brand, kcal_100g, protein_100g, carbs_100g, fat_100g,
           fiber_100g, sugar_100g, sat_fat_100g, salt_100g, default_serving_g, source, source_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ...values, draft.source, draft.sourceId,
      );
      id = res.lastInsertRowId;
    }

    for (const [code, amount] of Object.entries(draft.micros)) {
      await db.runAsync(
        `INSERT INTO food_nutrients (food_id, nutrient_code, amount_100g) VALUES (?, ?, ?)
         ON CONFLICT(food_id, nutrient_code) DO UPDATE SET amount_100g = excluded.amount_100g`,
        id, code, amount,
      );
    }
  });

  const food = await getFood(db, id!);
  if (!food) throw new Error('Lebensmittel konnte nicht gespeichert werden');
  return food;
}
