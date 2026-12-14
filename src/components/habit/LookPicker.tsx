import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useT } from '@/i18n';
import { HABIT_ICON_KEYS, type HabitIcon } from '@/lib/habitIcons';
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
const COLOR_COLUMNS = 5;
const ICON_COLUMNS = 7;

/** Equal columns that fill the width; the last row keeps the same cell size. */
function Grid({ columns, children }: { columns: number; children: ReactNode[] }) {
  const rows: ReactNode[][] = [];
  for (let i = 0; i < children.length; i += columns) rows.push(children.slice(i, i + columns));
  return (
    <View style={styles.grid}>
      {rows.map((row, r) => (
        <View key={r} style={styles.gridRow}>
          {row.map((cell, c) => (
            <View key={c} style={styles.cell}>
              {cell}
            </View>
          ))}
          {Array.from({ length: columns - row.length }, (_, k) => (
            <View key={`pad${k}`} style={styles.cell} />
          ))}
        </View>
      ))}
    </View>
  );
}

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
  const t = useT().editor;
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t.colorGroup}>
      <Grid columns={COLOR_COLUMNS}>
        {HABIT_COLOR_KEYS.map((key) => {
          const selected = key === value;
          return (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityLabel={t.colorName[key]}
              accessibilityState={{ selected }}
              hitSlop={4}
              onPress={() => onChange(key)}
              style={[styles.ring, { borderColor: selected ? colors.ink : 'transparent' }]}
            >
              <View style={[styles.swatch, { backgroundColor: habitTint(key, dark).fg }]} />
            </Pressable>
          );
        })}
      </Grid>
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
  const t = useT().editor;
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t.iconGroup}>
      <Grid columns={ICON_COLUMNS}>
        {HABIT_ICON_KEYS.map((key) => {
          const selected = key === value;
          return (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityLabel={t.iconName[key]}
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
              <HabitGlyph icon={key} size={22} tintColor={selected ? tint.fg : colors.inkMuted} />
            </Pressable>
          );
        })}
      </Grid>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: space.sm },
  gridRow: { flexDirection: 'row', gap: space.sm },
  cell: { flex: 1, alignItems: 'center' },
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
    alignSelf: 'stretch',
    aspectRatio: 1,
    borderRadius: radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
