import { useColorScheme } from 'react-native';

import { darkColors, lightColors, type Palette } from './colors';

export * from './colors';
export * from './habitColors';
export * from './tokens';
export * from './typography';

/** Follows the phone's light/dark setting (Plan 2). */
export function useColors(): Palette {
  return useColorScheme() === 'dark' ? darkColors : lightColors;
}

export function useIsDark(): boolean {
  return useColorScheme() === 'dark';
}
