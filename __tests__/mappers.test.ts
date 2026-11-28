import { mapOffProduct } from '@/api/openFoodFacts';
import { mapUsdaFood } from '@/api/usda';
import { translateForUsda } from '@/api/usdaTranslations';
import { defaultMealFor } from '@/domain/meal';

describe('mapOffProduct', () => {
  it('mappt Makros und rechnet Mikronährstoffe von g in mg/µg um', () => {
    const f = mapOffProduct({
      code: '4000000000000',
      product_name: 'Oats',
      product_name_de: 'Haferflocken zart',
      brands: 'Kölln, Peter Kölln',
      serving_quantity: '40',
      nutriments: {
        'energy-kcal_100g': 372,
        proteins_100g: 13.5,
        carbohydrates_100g: 58.7,
        fat_100g: 7,
        fiber_100g: 10,
        'vitamin-c_100g': 0.012, // 12 mg
        'vitamin-d_100g': 0.000005, // 5 µg
        iron_100g: 0.0046, // 4,6 mg
      },
    });
    expect(f).not.toBeNull();
    expect(f!.name).toBe('Haferflocken zart');
    expect(f!.brand).toBe('Kölln');
    expect(f!.defaultServingG).toBe(40);
    expect(f!.kcal100g).toBe(372);
    expect(f!.micros.vit_c).toBeCloseTo(12);
    expect(f!.micros.vit_d).toBeCloseTo(5);
    expect(f!.micros.iron).toBeCloseTo(4.6);
  });

  it('rechnet kJ in kcal um, wenn kcal fehlt', () => {
    const f = mapOffProduct({
      code: '1',
      product_name: 'Test',
      nutriments: { 'energy-kj_100g': 418.4, proteins_100g: 1, carbohydrates_100g: 1, fat_100g: 1 },
    });
    expect(f!.kcal100g).toBeCloseTo(100);
  });

  it('verwirft Produkte ohne Kernwerte', () => {
    expect(mapOffProduct({ code: '1', product_name: 'X', nutriments: { proteins_100g: 1 } })).toBeNull();
    expect(mapOffProduct({ code: '1', nutriments: {} })).toBeNull();
  });
});

describe('mapUsdaFood', () => {
  it('mappt Nährstoff-IDs und Einheiten', () => {
    const f = mapUsdaFood(
      {
        fdcId: 171688,
        description: 'Apples, raw, with skin',
        foodNutrients: [
          { nutrientId: 1008, unitName: 'KCAL', value: 52 },
          { nutrientId: 1062, unitName: 'kJ', value: 218 },
          { nutrientId: 1003, unitName: 'G', value: 0.26 },
          { nutrientId: 1004, unitName: 'G', value: 0.17 },
          { nutrientId: 1005, unitName: 'G', value: 13.8 },
          { nutrientId: 1162, unitName: 'MG', value: 4.6 },
          { nutrientId: 1092, unitName: 'MG', value: 107 },
          { nutrientId: 1093, unitName: 'MG', value: 1 },
          { nutrientId: 1185, unitName: 'UG', value: 2.2 },
        ],
      },
      'Apfel',
    );
    expect(f).not.toBeNull();
    expect(f!.name).toBe('Apfel (Apples, raw, with skin)');
    expect(f!.sourceId).toBe('171688');
    expect(f!.kcal100g).toBe(52);
    expect(f!.micros.vit_c).toBe(4.6);
    expect(f!.micros.potassium).toBe(107);
    expect(f!.micros.vit_k).toBe(2.2);
    expect(f!.salt100g).toBeCloseTo(0.0025);
  });

  it('verwirft Einträge ohne kcal', () => {
    expect(
      mapUsdaFood({ fdcId: 1, description: 'X', foodNutrients: [{ nutrientId: 1003, unitName: 'G', value: 1 }] }),
    ).toBeNull();
  });
});

describe('translateForUsda', () => {
  it('übersetzt bekannte Begriffe, sonst null', () => {
    expect(translateForUsda('Apfel')).toBe('apple raw');
    expect(translateForUsda('  haferflocken ')).toBe('oats');
    expect(translateForUsda('gekochter Reis')).toBe('rice white cooked');
    expect(translateForUsda('Schokoriegel')).toBeNull();
  });
});

describe('defaultMealFor', () => {
  it('wählt die Mahlzeit nach Uhrzeit', () => {
    expect(defaultMealFor(new Date(2026, 0, 1, 7, 0))).toBe('breakfast');
    expect(defaultMealFor(new Date(2026, 0, 1, 12, 30))).toBe('lunch');
    expect(defaultMealFor(new Date(2026, 0, 1, 16, 0))).toBe('snack');
    expect(defaultMealFor(new Date(2026, 0, 1, 19, 0))).toBe('dinner');
    expect(defaultMealFor(new Date(2026, 0, 1, 23, 0))).toBe('snack');
  });
});
