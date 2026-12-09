import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { type HabitIcon as HabitIconKey, habitIcons } from '@/lib/habitIcons';
import { type HabitColor, type HabitTint, habitTint, radius, useIsDark } from '@/theme';

/** The habit's own color, for the current light/dark mode. */
export function useHabitTint(color: HabitColor): HabitTint {
  return habitTint(color, useIsDark());
}

/** Just the symbol: SF Symbol on iPhone, Material Symbol on Android and web. */
export function HabitGlyph({
  icon,
  size,
  tintColor,
}: {
  icon: HabitIconKey;
  size: number;
  tintColor: string;
}) {
  const def = habitIcons[icon];
  return (
    <SymbolView
      name={{ ios: def.ios, android: def.material, web: def.material }}
      size={size}
      tintColor={tintColor}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

type Props = {
  icon: HabitIconKey;
  color: HabitColor;
  /** Side of the rounded tile. */
  size?: number;
};

/** A habit's icon on a soft tile in its color. Decorative: the name says what it is. */
export function HabitIcon({ icon, color, size = 40 }: Props) {
  const tint = useHabitTint(color);
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: radius.md, backgroundColor: tint.soft },
      ]}
    >
      <HabitGlyph icon={icon} size={Math.round(size * 0.55)} tintColor={tint.fg} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
