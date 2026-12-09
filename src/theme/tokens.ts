/** 4pt grid. Screen padding = lg. Touch targets >= 44. */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

export const shadow = {
  card: {
    shadowColor: '#1C1B19',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;

export const motion = {
  fast: 150,
  base: 250,
  spring: { damping: 15, stiffness: 180 },
} as const;

export const hitSlop = { top: 8, bottom: 8, left: 8, right: 8 } as const;
