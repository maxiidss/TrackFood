export type FoodSource = 'off' | 'usda' | 'custom';
export type EntrySource = 'manual' | 'photo';
export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MEALS: Meal[] = ['breakfast', 'lunch', 'dinner', 'snack'];

/** Kalorien und Makros – entweder pro 100 g oder als absolute Menge. */
export interface Macros {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

/** Ein Lebensmittel, Nährwerte immer pro 100 g. */
export interface Food {
  id: number;
  source: FoodSource;
  sourceId: string | null;
  name: string;
  brand: string | null;
  kcal100g: number;
  protein100g: number;
  carbs100g: number;
  fat100g: number;
  fiber100g: number | null;
  sugar100g: number | null;
  satFat100g: number | null;
  salt100g: number | null;
  defaultServingG: number | null;
}

/** Lebensmittel aus einer externen Quelle, noch nicht in der lokalen DB. */
export interface FoodDraft extends Omit<Food, 'id'> {
  /** Mikronährstoffe pro 100 g, Schlüssel = Nährstoff-Code aus nutrients.ts */
  micros: Record<string, number>;
}

export interface LogEntry extends Macros {
  id: number;
  date: string; // YYYY-MM-DD (lokal)
  meal: Meal;
  foodId: number;
  foodName: string;
  grams: number;
  source: EntrySource;
  confidence: number | null;
}

export interface Goal {
  validFrom: string;
  kcal: number;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
}
