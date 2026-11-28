import { DEFAULT_GOAL, goalToMacroTargets, macrosForGrams, progress, sumMacros } from '@/domain/calc';
import { addDays, toDateKey } from '@/domain/date';
import { parseDecimal } from '@/domain/format';

describe('macrosForGrams', () => {
  const oats = { kcal100g: 372, protein100g: 13.5, carbs100g: 58.7, fat100g: 7 };

  it('rechnet pro 100 g auf die Portion um', () => {
    const m = macrosForGrams(oats, 50);
    expect(m.kcal).toBeCloseTo(186);
    expect(m.protein).toBeCloseTo(6.75);
    expect(m.carbs).toBeCloseTo(29.35);
    expect(m.fat).toBeCloseTo(3.5);
  });

  it('behandelt negative Mengen als 0', () => {
    expect(macrosForGrams(oats, -10).kcal).toBe(0);
  });
});

describe('sumMacros', () => {
  it('summiert, leere Liste ergibt 0', () => {
    expect(sumMacros([])).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
    expect(
      sumMacros([
        { kcal: 100, protein: 1, carbs: 2, fat: 3 },
        { kcal: 50, protein: 1, carbs: 1, fat: 1 },
      ]),
    ).toEqual({ kcal: 150, protein: 2, carbs: 3, fat: 4 });
  });
});

describe('goalToMacroTargets', () => {
  it('rechnet Standardziel 2000 kcal 25/50/25 in Gramm um', () => {
    const t = goalToMacroTargets(DEFAULT_GOAL);
    expect(t.kcal).toBe(2000);
    expect(t.protein).toBeCloseTo(125);
    expect(t.carbs).toBeCloseTo(250);
    expect(t.fat).toBeCloseTo(55.56, 1);
  });
});

describe('progress', () => {
  it('kappt bei 1 und erkennt Überschreitung', () => {
    expect(progress(50, 100)).toEqual({ ratio: 0.5, over: false });
    expect(progress(150, 100)).toEqual({ ratio: 1, over: true });
    expect(progress(10, 0)).toEqual({ ratio: 0, over: false });
  });
});

describe('date', () => {
  it('nutzt lokale Zeit und rechnet über Monatsgrenzen', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });
});

describe('parseDecimal', () => {
  it('akzeptiert Komma und Punkt', () => {
    expect(parseDecimal('12,5')).toBe(12.5);
    expect(parseDecimal('80')).toBe(80);
    expect(parseDecimal('abc')).toBeNaN();
    expect(parseDecimal('')).toBeNaN();
  });
});
