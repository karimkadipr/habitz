/**
 * Keystone color tokens. Calm, warm "paper journal" palette.
 * Rule: a missed day is NEVER red. `danger` is for destructive actions only.
 */
export const lightColors = {
  // surfaces
  bg: '#F7F5F0',
  surface: '#FFFFFF',
  surfaceAlt: '#EFECE5',
  border: '#E4E0D8',
  /** Dims the screen behind a sheet. */
  scrim: 'rgba(28, 27, 25, 0.42)',

  // text
  ink: '#1C1B19',
  inkMuted: '#6B6760',
  inkFaint: '#A8A39A',
  onPrimary: '#FFFFFF',

  // states
  primary: '#2F6F4F', // moss: done, primary actions
  primarySoft: '#DCEBE2',
  focus: '#E39B2D', // amber: the one habit to bring back
  focusSoft: '#FBEBD0',
  mini: '#8FB8A0', // small version done: still counts
  missed: '#C9C4BA', // hollow outline
  danger: '#B5483B',
} as const;

export type ColorToken = keyof typeof lightColors;
export type Palette = Record<ColorToken, string>;

/** Defined now, shipped in Plan 2. */
export const darkColors: Palette = {
  bg: '#141412',
  surface: '#1E1D1B',
  surfaceAlt: '#2A2926',
  border: '#34322E',
  scrim: 'rgba(0, 0, 0, 0.6)',
  ink: '#F2EFE8',
  inkMuted: '#A9A49B',
  inkFaint: '#6E6A63',
  onPrimary: '#0F1F17',
  primary: '#6FB48E',
  primarySoft: '#21352A',
  focus: '#F0B04F',
  focusSoft: '#3A2D17',
  mini: '#4F7A62',
  missed: '#55524C',
  danger: '#E07A6D',
};
