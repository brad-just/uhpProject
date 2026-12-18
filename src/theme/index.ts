import { useColorScheme } from 'react-native';

const light = {
  primary: '#A5243B',
  onPrimary: '#FFFFFF',
  background: '#F4F2F2',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  muted: '#5F5858',
  border: '#DDD6D6',
  success: '#1E7B3A',
  danger: '#B3261E',
};

const dark: typeof light = {
  primary: '#D2475F',
  onPrimary: '#FFFFFF',
  background: '#121010',
  surface: '#1E1B1B',
  text: '#F2EEEE',
  muted: '#B5ACAC',
  border: '#352F2F',
  success: '#5BC27A',
  danger: '#F2877F',
};

export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = 12;
