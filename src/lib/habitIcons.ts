/**
 * The icons a habit can have. Each key maps to an SF Symbol (iPhone) and a
 * Material Symbol (Android and web), drawn by expo-symbols.
 * Pure data, so the DB layer can validate keys without loading React
 * (the import below is types only: names are checked at compile time).
 */
import type { AndroidSymbol, SFSymbol } from 'expo-symbols';

export interface HabitIconDef {
  label: string;
  ios: SFSymbol;
  material: AndroidSymbol;
}

export const habitIcons = {
  leaf: { label: 'Leaf', ios: 'leaf.fill', material: 'eco' },
  book: { label: 'Book', ios: 'book.fill', material: 'menu_book' },
  pencil: { label: 'Writing', ios: 'pencil', material: 'edit' },
  brain: { label: 'Learning', ios: 'brain.head.profile', material: 'psychology' },
  globe: { label: 'Language', ios: 'globe', material: 'language' },
  music: { label: 'Music', ios: 'music.note', material: 'music_note' },
  paint: { label: 'Art', ios: 'paintbrush.fill', material: 'brush' },
  run: { label: 'Running', ios: 'figure.run', material: 'directions_run' },
  walk: { label: 'Walking', ios: 'figure.walk', material: 'directions_walk' },
  bike: { label: 'Cycling', ios: 'bicycle', material: 'directions_bike' },
  dumbbell: { label: 'Strength', ios: 'dumbbell.fill', material: 'fitness_center' },
  meditate: { label: 'Meditation', ios: 'figure.mind.and.body', material: 'self_improvement' },
  heart: { label: 'Heart', ios: 'heart.fill', material: 'favorite' },
  water: { label: 'Water', ios: 'drop.fill', material: 'water_drop' },
  food: { label: 'Meals', ios: 'fork.knife', material: 'restaurant' },
  veggie: { label: 'Vegetables', ios: 'carrot.fill', material: 'nutrition' },
  coffee: { label: 'Coffee', ios: 'cup.and.saucer.fill', material: 'local_cafe' },
  pill: { label: 'Medicine', ios: 'pills.fill', material: 'medication' },
  sleep: { label: 'Sleep', ios: 'bed.double.fill', material: 'bed' },
  moon: { label: 'Evening', ios: 'moon.fill', material: 'bedtime' },
  sun: { label: 'Morning', ios: 'sun.max.fill', material: 'light_mode' },
  home: { label: 'Home', ios: 'house.fill', material: 'home' },
  people: { label: 'People', ios: 'person.2.fill', material: 'group' },
  money: { label: 'Money', ios: 'banknote.fill', material: 'payments' },
  phoneOff: { label: 'Less phone', ios: 'iphone.slash', material: 'mobile_off' },
  noSmoking: { label: 'No smoking', ios: 'nosign', material: 'smoke_free' },
  star: { label: 'Star', ios: 'star.fill', material: 'star' },
  check: { label: 'Check', ios: 'checkmark.circle.fill', material: 'check_circle' },
} as const satisfies Record<string, HabitIconDef>;

export type HabitIcon = keyof typeof habitIcons;
export const HABIT_ICON_KEYS = Object.keys(habitIcons) as HabitIcon[];
export const DEFAULT_HABIT_ICON: HabitIcon = 'leaf';

export function isHabitIcon(v: unknown): v is HabitIcon {
  return typeof v === 'string' && Object.hasOwn(habitIcons, v);
}
