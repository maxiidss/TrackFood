const intFmt = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const oneFmt = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

export const fmtInt = (n: number) => intFmt.format(Math.round(n));
export const fmt1 = (n: number) => oneFmt.format(n);
export const fmtGrams = (n: number) => `${fmtInt(n)} g`;

/** Parst Eingaben wie "12,5" oder "12.5". Gibt NaN bei ungültiger Eingabe. */
export function parseDecimal(input: string): number {
  const cleaned = input.trim().replace(',', '.');
  if (cleaned === '' || !/^\d*\.?\d*$/.test(cleaned)) return NaN;
  return Number(cleaned);
}
