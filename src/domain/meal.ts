import type { Meal } from './types';

/** Schlägt eine Mahlzeit anhand der Uhrzeit vor. */
export function defaultMealFor(now: Date = new Date()): Meal {
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes < 10 * 60 + 30) return 'breakfast';
  if (minutes < 14 * 60 + 30) return 'lunch';
  if (minutes < 17 * 60 + 30) return 'snack';
  if (minutes < 21 * 60 + 30) return 'dinner';
  return 'snack';
}

export function isMeal(v: unknown): v is Meal {
  return v === 'breakfast' || v === 'lunch' || v === 'dinner' || v === 'snack';
}
