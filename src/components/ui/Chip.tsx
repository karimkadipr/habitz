import { Pressable, StyleSheet, View } from 'react-native';

import { type ColorToken, hitSlop, radius, space, useColors } from '@/theme';

import { Text } from './Text';

type Tone = 'neutral' | 'primary' | 'focus';

type Props = {
  label: string;
  tone?: Tone;
  /** Selectable chips fill in when selected. */
  selected?: boolean;
  onPress?: () => void;
};

const tones: Record<Tone, { bg: ColorToken; fg: ColorToken; selectedBg: ColorToken }> = {
  neutral: { bg: 'surfaceAlt', fg: 'inkMuted', selectedBg: 'ink' },
  primary: { bg: 'primarySoft', fg: 'primary', selectedBg: 'primary' },
  focus: { bg: 'focusSoft', fg: 'ink', selectedBg: 'focus' },
};

export function Chip({ label, tone = 'neutral', selected = false, onPress }: Props) {
  const colors = useColors();
  const t = tones[tone];
  const bg = selected ? colors[t.selectedBg] : colors[t.bg];
  const fg: ColorToken = selected ? 'onPrimary' : t.fg;

  const content = (
    <Text variant="label" color={fg}>
      {label}
    </Text>
  );

  if (!onPress) {
    return <View style={[styles.base, { backgroundColor: bg }]}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={hitSlop}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles.pressable,
        { backgroundColor: bg, opacity: pressed ? 0.75 : 1 },
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    minHeight: 28,
  },
  /** Tappable chips get a full-size target. */
  pressable: { minHeight: 36, paddingHorizontal: space.md + 2 },
});
