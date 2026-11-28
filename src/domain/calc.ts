import type { Food, Goal, Macros } from './types';

export const KCAL_PER_G = { protein: 4, carbs: 4, fat: 9 } as const;

export const ZERO_MACROS: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

/** Rechnet Nährwerte pro 100 g auf eine Portion in Gramm um. */
export function macrosForGrams(
  food: Pick<Food, 'kcal100g' | 'protein100g' | 'carbs100g' | 'fat100g'>,
  grams: number,
): Macros {
  const f = Math.max(0, grams) / 100;
  return {
    kcal: food.kcal100g * f,
    protein: food.protein100g * f,
    carbs: food.carbs100g * f,
    fat: food.fat100g * f,
  };
}

export function sumMacros(items: Macros[]): Macros {
  return items.reduce(
    (acc, m) => ({
      kcal: acc.kcal + m.kcal,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    ZERO_MACROS,
  );
}

/** Wandelt ein Ziel (kcal + Prozentverteilung) in Gramm-Ziele um. */
export function goalToMacroTargets(goal: Goal): Macros {
  return {
    kcal: goal.kcal,
    protein: (goal.kcal * goal.proteinPct) / 100 / KCAL_PER_G.protein,
    carbs: (goal.kcal * goal.carbsPct) / 100 / KCAL_PER_G.carbs,
    fat: (goal.kcal * goal.fatPct) / 100 / KCAL_PER_G.fat,
  };
}

/** Fortschritt 0..1 (gekappt) plus Info, ob das Ziel überschritten ist. */
export function progress(value: number, target: number): { ratio: number; over: boolean } {
  if (target <= 0) return { ratio: 0, over: false };
  const raw = value / target;
  return { ratio: Math.min(1, Math.max(0, raw)), over: raw > 1 };
}

export const DEFAULT_GOAL: Goal = {
  validFrom: '1970-01-01',
  kcal: 2000,
  proteinPct: 25,
  carbsPct: 50,
  fatPct: 25,
};
