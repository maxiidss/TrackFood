import { NUTRIENTS } from '@/domain/nutrients';
import type { FoodDraft } from '@/domain/types';

import { fetchJson } from './http';
import { translateForUsda } from './usdaTranslations';

const BASE = 'https://api.nal.usda.gov/fdc/v1/foods/search';

// Übergangslösung: Key aus .env.local (wandert in Feature 5 ins Backend).
const API_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY || 'DEMO_KEY';

/** USDA-Nährstoff-IDs für Kalorien/Makros. */
const ID = {
  energyKcal: [1008, 2047, 2048],
  protein: [1003],
  fat: [1004],
  carbs: [1005, 1050],
  fiber: [1079],
  sugar: [2000, 1063],
  satFat: [1258],
  sodium: [1093],
};

export interface UsdaFoodNutrient {
  nutrientId?: number;
  unitName?: string;
  value?: number;
}

export interface UsdaFood {
  fdcId: number;
  description: string;
  dataType?: string;
  foodNutrients?: UsdaFoodNutrient[];
}

interface UsdaSearchResponse {
  foods?: UsdaFood[];
}

const UNIT_FACTORS: Record<string, Record<string, number>> = {
  // Quelleinheit → Zieleinheit
  mg: { MG: 1, UG: 0.001, G: 1000 },
  µg: { UG: 1, MG: 1000, G: 1_000_000 },
};

/** Wandelt einen USDA-Eintrag (Foundation/SR Legacy, Werte pro 100 g) um. */
export function mapUsdaFood(f: UsdaFood, displayPrefix?: string): FoodDraft | null {
  const byId = new Map<number, UsdaFoodNutrient>();
  for (const n of f.foodNutrients ?? []) {
    if (n.nutrientId != null && typeof n.value === 'number') byId.set(n.nutrientId, n);
  }
  const pick = (ids: number[], unit?: string): number | null => {
    for (const id of ids) {
      const n = byId.get(id);
      if (n && (!unit || n.unitName?.toUpperCase() === unit)) return n.value!;
    }
    return null;
  };

  const kcal = pick(ID.energyKcal, 'KCAL');
  const protein = pick(ID.protein);
  const carbs = pick(ID.carbs);
  const fat = pick(ID.fat);
  if (kcal == null || protein == null || carbs == null || fat == null) return null;

  const micros: Record<string, number> = {};
  for (const def of NUTRIENTS) {
    for (const id of def.usdaIds) {
      const n = byId.get(id);
      const factor = n?.unitName ? UNIT_FACTORS[def.unit][n.unitName.toUpperCase()] : undefined;
      if (n && factor != null) {
        micros[def.code] = n.value! * factor;
        break;
      }
    }
  }

  const sodiumMg = pick(ID.sodium);
  const description = f.description.trim();

  return {
    source: 'usda',
    sourceId: String(f.fdcId),
    name: displayPrefix ? `${displayPrefix} (${description})` : description,
    brand: null,
    kcal100g: kcal,
    protein100g: protein,
    carbs100g: carbs,
    fat100g: fat,
    fiber100g: pick(ID.fiber),
    sugar100g: pick(ID.sugar),
    satFat100g: pick(ID.satFat),
    // Salz = Natrium × 2,5
    salt100g: sodiumMg != null ? (sodiumMg * 2.5) / 1000 : null,
    defaultServingG: null,
    micros,
  };
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Sucht in USDA. Deutsche Begriffe werden über die Übersetzungstabelle
 * ins Englische übertragen; unbekannte Begriffe werden unverändert gesendet.
 */
export async function searchUsda(query: string, signal?: AbortSignal): Promise<FoodDraft[]> {
  const translated = translateForUsda(query);
  const params = new URLSearchParams({
    api_key: API_KEY,
    query: translated ?? query,
    dataType: 'Foundation,SR Legacy',
    pageSize: '15',
  });
  const data = await fetchJson<UsdaSearchResponse>(`${BASE}?${params}`, { signal });
  const prefix = translated ? capitalize(query.trim()) : undefined;
  return (data.foods ?? [])
    .map((f) => mapUsdaFood(f, prefix))
    .filter((f): f is FoodDraft => f != null);
}
