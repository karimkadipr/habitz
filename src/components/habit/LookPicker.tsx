import { Pressable, StyleSheet, View } from 'react-native';

import { HABIT_ICON_KEYS, type HabitIcon, habitIcons } from '@/lib/habitIcons';
import {
  HABIT_COLOR_KEYS,
  type HabitColor,
  habitTint,
  radius,
  space,
  useColors,
  useIsDark,
} from '@/theme';

import { HabitGlyph } from './HabitIcon';

const SWATCH = 36;
const TILE = 48;

/** Color swatches: one tap picks the habit's color. */
export function ColorPicker({
  value,
  onChange,
}: {
  value: HabitColor;
  onChange: (c: HabitColor) => void;
}) {
  const colors = useColors();
  const dark = useIsDark();
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup" accessibilityLabel="Color">
      {HABIT_COLOR_KEYS.map((key) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityLabel={key[0].toUpperCase() + key.slice(1)}
            accessibilityState={{ selected }}
            hitSlop={4}
            onPress={() => onChange(key)}
            style={[styles.ring, { borderColor: selected ? colors.ink : 'transparent' }]}
          >
            <View style={[styles.swatch, { backgroundColor: habitTint(key, dark).fg }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** Icon grid, drawn in the chosen color. */
export function IconPicker({
  value,
  color,
  onChange,
}: {
  value: HabitIcon;
  color: HabitColor;
  onChange: (i: HabitIcon) => void;
}) {
  const colors = useColors();
  const tint = habitTint(color, useIsDark());
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup" accessibilityLabel="Icon">
      {HABIT_ICON_KEYS.map((key) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityLabel={habitIcons[key].label}
            accessibilityState={{ selected }}
            onPress={() => onChange(key)}
            style={({ pressed }) => [
              styles.tile,
              {
                backgroundColor: selected ? tint.soft : colors.surface,
                borderColor: selected ? tint.fg : colors.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <HabitGlyph icon={key} size={24} tintColor={selected ? tint.fg : colors.inkMuted} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  ring: {
    width: SWATCH + 8,
    height: SWATCH + 8,
    borderRadius: (SWATCH + 8) / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: SWATCH / 2 },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
