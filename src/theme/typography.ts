import type { TextStyle } from 'react-native';

/** Font family names, as registered by useFonts in the root layout. */
export const fonts = {
  serif: 'Fraunces_400Regular',
  serifSemiBold: 'Fraunces_600SemiBold',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
} as const;

export const type = {
  display: { fontFamily: fonts.serifSemiBold, fontSize: 32, lineHeight: 38 },
  statement: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 30 },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 16 },
  overline: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  numeric: { fontFamily: fonts.sansSemiBold, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;
