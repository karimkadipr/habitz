/**
 * 4pt grid. Touch targets >= 44.
 * Rhythm: `gutter` at the screen edges, `section` between sections,
 * `md` between things inside a section, `xs` between a label and its value.
 */
export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  gutter: 20,
  xl: 24,
  section: 32,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

export const shadow = {
  card: {
    shadowColor: '#1C1B19',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  /** A switch knob or slider thumb: a small lift. */
  knob: {
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
} as const;

export const motion = {
  fast: 150,
  base: 250,
  spring: { damping: 15, stiffness: 180 },
  /** Sheets: settles quickly with barely any overshoot. */
  sheetSpring: { damping: 28, stiffness: 280, mass: 0.9 },
  sheetExit: 220,
} as const;

export const hitSlop = { top: 8, bottom: 8, left: 8, right: 8 } as const;
