import { useColorScheme } from 'react-native';

const light = {
  error: '#BA1A1A',
  onPrimary: '#FFFFFF',
  onSecondaryContainer: '#2C151B',
  onSurface: '#22191B',
  onSurfaceVariant: '#514347',
  outline: '#837377',
  outlineVariant: '#D5C2C6',
  primary: '#B01B4F',
  secondaryContainer: '#FFD9E1',
  success: '#2E7D32',
  surface: '#FFF8F8',
  surfaceContainer: '#FCEAED',
};

export type Colors = typeof light;

const dark: Colors = {
  error: '#FFB4AB',
  onPrimary: '#611430',
  onSecondaryContainer: '#FFD9E1',
  onSurface: '#F0DEE0',
  onSurfaceVariant: '#D5C2C6',
  outline: '#9E8C90',
  outlineVariant: '#514347',
  primary: '#FFB1C4',
  secondaryContainer: '#5C3F45',
  success: '#7FD98A',
  surface: '#1A1113',
  surfaceContainer: '#271D1F',
};

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}
