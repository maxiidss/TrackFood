import { useColorScheme } from 'react-native';

const light = {
  background: '#F5F6F8',
  card: '#FFFFFF',
  text: '#16181D',
  textMuted: '#646B78',
  border: '#E2E5EA',
  track: '#E8EBF0',
  primary: '#2E7D5B',
  onPrimary: '#FFFFFF',
  danger: '#C2410C',
  kcal: '#2E7D5B',
  protein: '#2563EB',
  carbs: '#D97706',
  fat: '#9333EA',
  estimate: '#B45309',
};

export type Palette = typeof light;

const dark: Palette = {
  background: '#0F1115',
  card: '#1A1D23',
  text: '#ECEEF2',
  textMuted: '#9AA1AD',
  border: '#2A2E36',
  track: '#2A2E36',
  primary: '#4CB389',
  onPrimary: '#0F1115',
  danger: '#FB923C',
  kcal: '#4CB389',
  protein: '#60A5FA',
  carbs: '#FBBF24',
  fat: '#C084FC',
  estimate: '#FBBF24',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 6, md: 12, lg: 16 } as const;

export function useColors(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}
