/**
 * The colors a habit can wear (its icon tile, check button and done days).
 * Muted to sit with the paper palette, and none of them reads as "missed".
 * Amber is left out on purpose: it belongs to the focus habit.
 * Pure data, so the DB layer can validate keys without loading React.
 */
export interface HabitTint {
  /** Icon, filled check, done dots. */
  fg: string;
  /** Icon tile background, light fills. */
  soft: string;
}

export const habitColors = {
  moss: { light: { fg: '#2F6F4F', soft: '#DCEBE2' }, dark: { fg: '#6FB48E', soft: '#21352A' } },
  sage: { light: { fg: '#5E8C6A', soft: '#E3EEE4' }, dark: { fg: '#8DBF98', soft: '#223127' } },
  teal: { light: { fg: '#2E7A7A', soft: '#D8ECEA' }, dark: { fg: '#6BB8B5', soft: '#1C3433' } },
  sky: { light: { fg: '#3A6EA5', soft: '#DDE8F3' }, dark: { fg: '#82AEDB', soft: '#1D2B3A' } },
  indigo: { light: { fg: '#5A5AA8', soft: '#E4E3F3' }, dark: { fg: '#9D9CE0', soft: '#26253D' } },
  plum: { light: { fg: '#8A4F7D', soft: '#F0E1EC' }, dark: { fg: '#C891BC', soft: '#362331' } },
  rose: { light: { fg: '#B5577A', soft: '#F6E0E8' }, dark: { fg: '#E08FAE', soft: '#3A2129' } },
  clay: { light: { fg: '#B4613E', soft: '#F5E2D8' }, dark: { fg: '#E09A78', soft: '#3A251C' } },
  olive: { light: { fg: '#6F6F28', soft: '#ECECD6' }, dark: { fg: '#BDBD6E', soft: '#2E2E1A' } },
  slate: { light: { fg: '#5B6773', soft: '#E3E7EA' }, dark: { fg: '#A3AEB9', soft: '#262B30' } },
} as const satisfies Record<string, { light: HabitTint; dark: HabitTint }>;

export type HabitColor = keyof typeof habitColors;
export const HABIT_COLOR_KEYS = Object.keys(habitColors) as HabitColor[];
export const DEFAULT_HABIT_COLOR: HabitColor = 'moss';

export function isHabitColor(v: unknown): v is HabitColor {
  return typeof v === 'string' && Object.hasOwn(habitColors, v);
}

/** The first color not in `used`; once all are taken, they repeat in order. */
export function nextFreeColor(used: readonly HabitColor[]): HabitColor {
  const taken = new Set(used);
  return (
    HABIT_COLOR_KEYS.find((c) => !taken.has(c)) ??
    HABIT_COLOR_KEYS[used.length % HABIT_COLOR_KEYS.length]
  );
}

export function habitTint(color: HabitColor, dark: boolean): HabitTint {
  return habitColors[color][dark ? 'dark' : 'light'];
}
