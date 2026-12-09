import type { TextStyle } from 'react-native';

/** Font family names, as registered by useFonts in the root layout. */
export const fonts = {
  serif: 'Fraunces_400Regular',
  serifSemiBold: 'Fraunces_600SemiBold',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
} as const;

/**
 * One scale for the whole app. Serif (Fraunces) is the voice: screen titles, habit names
 * on their own page, sentences. Sans (Inter) does the work: rows, labels, numbers.
 */
export const type = {
  /** Screen titles. */
  display: { fontFamily: fonts.serifSemiBold, fontSize: 34, lineHeight: 40, letterSpacing: -0.5 },
  /** A habit's name on its page, sheet titles, big numbers. */
  headline: { fontFamily: fonts.serifSemiBold, fontSize: 24, lineHeight: 30, letterSpacing: -0.3 },
  /** Sentences in the app's own voice: the why, empty states, a nudge. */
  statement: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 27 },
  /** Row and card titles. */
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, lineHeight: 22, letterSpacing: -0.1 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22 },
  /** Button text. */
  button: { fontFamily: fonts.sansSemiBold, fontSize: 15, lineHeight: 20 },
  /** Secondary line in a row, hints, field labels. */
  label: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 18 },
  /** Smallest readable text: metadata, footnotes. */
  caption: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 16 },
  overline: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  numeric: { fontFamily: fonts.sansSemiBold, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;
