import type { SQLiteDatabase } from 'expo-sqlite';

import { NUTRIENTS } from '@/domain/nutrients';

/**
 * Versionierte Migrationen. Niemals eine bestehende Migration ändern –
 * immer eine neue ans Ende anhängen. Die Version steht in PRAGMA user_version.
 */
const MIGRATIONS: string[] = [
  // 1: Grundschema
  `
  CREATE TABLE foods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL CHECK (source IN ('off','usda','custom')),
    source_id TEXT,
    name TEXT NOT NULL,
    brand TEXT,
    kcal_100g REAL NOT NULL,
    protein_100g REAL NOT NULL,
    carbs_100g REAL NOT NULL,
    fat_100g REAL NOT NULL,
    fiber_100g REAL,
    sugar_100g REAL,
    sat_fat_100g REAL,
    salt_100g REAL,
    default_serving_g REAL,
    last_used_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (source, source_id)
  );

  CREATE TABLE nutrients (
    code TEXT PRIMARY KEY,
    name_de TEXT NOT NULL,
    unit TEXT NOT NULL,
    daily_ref REAL NOT NULL,
    category TEXT NOT NULL
  );

  CREATE TABLE food_nutrients (
    food_id INTEGER NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
    nutrient_code TEXT NOT NULL REFERENCES nutrients(code),
    amount_100g REAL NOT NULL,
    PRIMARY KEY (food_id, nutrient_code)
  );

  CREATE TABLE log_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    meal TEXT NOT NULL CHECK (meal IN ('breakfast','lunch','dinner','snack')),
    food_id INTEGER NOT NULL REFERENCES foods(id),
    grams REAL NOT NULL CHECK (grams > 0),
    kcal REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL,
    source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','photo')),
    photo_analysis_id INTEGER,
    confidence REAL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX idx_log_entries_date ON log_entries(date);

  CREATE TABLE goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    valid_from TEXT NOT NULL UNIQUE,
    kcal REAL NOT NULL,
    protein_pct REAL NOT NULL,
    carbs_pct REAL NOT NULL,
    fat_pct REAL NOT NULL
  );
  `,
];

export async function migrate(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  while (version < MIGRATIONS.length) {
    const sql = MIGRATIONS[version];
    const next = version + 1;
    await db.withExclusiveTransactionAsync(async (txn) => {
      await txn.execAsync(sql);
      await txn.execAsync(`PRAGMA user_version = ${next}`);
    });
    version = next;
  }

  await syncNutrientCatalog(db);
}

/** Hält die Tabelle `nutrients` synchron mit dem Katalog im Code. */
async function syncNutrientCatalog(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const n of NUTRIENTS) {
      await db.runAsync(
        `INSERT INTO nutrients (code, name_de, unit, daily_ref, category)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(code) DO UPDATE SET
           name_de = excluded.name_de, unit = excluded.unit,
           daily_ref = excluded.daily_ref, category = excluded.category`,
        n.code, n.nameDe, n.unit, n.dailyRef, n.category,
      );
    }
  });
}
