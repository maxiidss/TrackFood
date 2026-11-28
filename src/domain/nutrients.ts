/**
 * Katalog der Mikronährstoffe.
 * dailyRef: Referenzwert pro Tag für Erwachsene (orientiert an DGE, gerundet).
 * usdaId: Nährstoff-ID in USDA FoodData Central.
 * offKey: Schlüssel in Open Food Facts `nutriments` (Werte dort in g pro 100 g).
 */
export type NutrientUnit = 'mg' | 'µg';
export type NutrientCategory = 'vitamin' | 'mineral';

export interface NutrientDef {
  code: string;
  nameDe: string;
  unit: NutrientUnit;
  dailyRef: number;
  category: NutrientCategory;
  usdaIds: number[];
  offKey: string;
}

export const NUTRIENTS: NutrientDef[] = [
  { code: 'vit_a', nameDe: 'Vitamin A', unit: 'µg', dailyRef: 800, category: 'vitamin', usdaIds: [1106], offKey: 'vitamin-a' },
  { code: 'vit_d', nameDe: 'Vitamin D', unit: 'µg', dailyRef: 20, category: 'vitamin', usdaIds: [1114], offKey: 'vitamin-d' },
  { code: 'vit_e', nameDe: 'Vitamin E', unit: 'mg', dailyRef: 12, category: 'vitamin', usdaIds: [1109], offKey: 'vitamin-e' },
  { code: 'vit_k', nameDe: 'Vitamin K', unit: 'µg', dailyRef: 70, category: 'vitamin', usdaIds: [1185], offKey: 'vitamin-k' },
  { code: 'vit_b1', nameDe: 'Vitamin B1 (Thiamin)', unit: 'mg', dailyRef: 1.1, category: 'vitamin', usdaIds: [1165], offKey: 'vitamin-b1' },
  { code: 'vit_b2', nameDe: 'Vitamin B2 (Riboflavin)', unit: 'mg', dailyRef: 1.2, category: 'vitamin', usdaIds: [1166], offKey: 'vitamin-b2' },
  { code: 'niacin', nameDe: 'Niacin', unit: 'mg', dailyRef: 14, category: 'vitamin', usdaIds: [1167], offKey: 'vitamin-pp' },
  { code: 'vit_b6', nameDe: 'Vitamin B6', unit: 'mg', dailyRef: 1.5, category: 'vitamin', usdaIds: [1175], offKey: 'vitamin-b6' },
  { code: 'folate', nameDe: 'Folat', unit: 'µg', dailyRef: 300, category: 'vitamin', usdaIds: [1190, 1177], offKey: 'vitamin-b9' },
  { code: 'vit_b12', nameDe: 'Vitamin B12', unit: 'µg', dailyRef: 4, category: 'vitamin', usdaIds: [1178], offKey: 'vitamin-b12' },
  { code: 'vit_c', nameDe: 'Vitamin C', unit: 'mg', dailyRef: 100, category: 'vitamin', usdaIds: [1162], offKey: 'vitamin-c' },
  { code: 'calcium', nameDe: 'Calcium', unit: 'mg', dailyRef: 1000, category: 'mineral', usdaIds: [1087], offKey: 'calcium' },
  { code: 'magnesium', nameDe: 'Magnesium', unit: 'mg', dailyRef: 350, category: 'mineral', usdaIds: [1090], offKey: 'magnesium' },
  { code: 'iron', nameDe: 'Eisen', unit: 'mg', dailyRef: 12.5, category: 'mineral', usdaIds: [1089], offKey: 'iron' },
  { code: 'zinc', nameDe: 'Zink', unit: 'mg', dailyRef: 10, category: 'mineral', usdaIds: [1095], offKey: 'zinc' },
  { code: 'potassium', nameDe: 'Kalium', unit: 'mg', dailyRef: 4000, category: 'mineral', usdaIds: [1092], offKey: 'potassium' },
  { code: 'sodium', nameDe: 'Natrium', unit: 'mg', dailyRef: 1500, category: 'mineral', usdaIds: [1093], offKey: 'sodium' },
  { code: 'phosphorus', nameDe: 'Phosphor', unit: 'mg', dailyRef: 700, category: 'mineral', usdaIds: [1091], offKey: 'phosphorus' },
  { code: 'iodine', nameDe: 'Jod', unit: 'µg', dailyRef: 180, category: 'mineral', usdaIds: [1100], offKey: 'iodine' },
  { code: 'selenium', nameDe: 'Selen', unit: 'µg', dailyRef: 65, category: 'mineral', usdaIds: [1103], offKey: 'selenium' },
];

export const NUTRIENT_BY_CODE = Object.fromEntries(NUTRIENTS.map((n) => [n.code, n]));

/** Umrechnungsfaktor von Gramm (Open Food Facts) in die Einheit des Nährstoffs. */
export function gramsToUnitFactor(unit: NutrientUnit): number {
  return unit === 'mg' ? 1_000 : 1_000_000;
}
