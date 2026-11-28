import { gramsToUnitFactor, NUTRIENTS } from '@/domain/nutrients';
import type { FoodDraft } from '@/domain/types';

import { fetchJson } from './http';

const BASE = 'https://world.openfoodfacts.org/cgi/search.pl';
const FIELDS = [
  'code',
  'product_name',
  'product_name_de',
  'brands',
  'nutriments',
  'serving_quantity',
].join(',');

export interface OffProduct {
  code?: string;
  product_name?: string;
  product_name_de?: string;
  brands?: string;
  serving_quantity?: number | string;
  nutriments?: Record<string, number | string | undefined>;
}

interface OffSearchResponse {
  products?: OffProduct[];
}

function num(v: unknown): number | null {
  const n = typeof v === 'string' ? Number(v.replace(',', '.')) : v;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
}

/** Wandelt ein Open-Food-Facts-Produkt in unser Format um; null, wenn Kernwerte fehlen. */
export function mapOffProduct(p: OffProduct): FoodDraft | null {
  const n = p.nutriments ?? {};
  const name = (p.product_name_de || p.product_name || '').trim();
  if (!p.code || !name) return null;

  let kcal = num(n['energy-kcal_100g']);
  if (kcal == null) {
    const kj = num(n['energy-kj_100g']) ?? num(n['energy_100g']);
    kcal = kj != null ? kj / 4.184 : null;
  }
  const protein = num(n['proteins_100g']);
  const carbs = num(n['carbohydrates_100g']);
  const fat = num(n['fat_100g']);
  if (kcal == null || protein == null || carbs == null || fat == null) return null;

  // OFF liefert Mikronährstoffe in g pro 100 g → in mg/µg umrechnen
  const micros: Record<string, number> = {};
  for (const def of NUTRIENTS) {
    const v = num(n[`${def.offKey}_100g`]);
    if (v != null && v >= 0) micros[def.code] = v * gramsToUnitFactor(def.unit);
  }

  const serving = num(p.serving_quantity);
  const brand = p.brands?.split(',')[0]?.trim() || null;

  return {
    source: 'off',
    sourceId: p.code,
    name,
    brand,
    kcal100g: kcal,
    protein100g: protein,
    carbs100g: carbs,
    fat100g: fat,
    fiber100g: num(n['fiber_100g']),
    sugar100g: num(n['sugars_100g']),
    satFat100g: num(n['saturated-fat_100g']),
    salt100g: num(n['salt_100g']),
    defaultServingG: serving != null && serving > 0 ? serving : null,
    micros,
  };
}

export async function searchOpenFoodFacts(query: string, signal?: AbortSignal): Promise<FoodDraft[]> {
  const params = new URLSearchParams({
    search_terms: query,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: '25',
    lc: 'de',
    cc: 'de',
    fields: FIELDS,
  });
  const data = await fetchJson<OffSearchResponse>(`${BASE}?${params}`, { signal, timeoutMs: 15_000 });
  return (data.products ?? []).map(mapOffProduct).filter((f): f is FoodDraft => f != null);
}
