import { I18nManager, Pressable, StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
} from 'react-native-reanimated';

import { motion, shadow, useColors } from '@/theme';

type Props = {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel: string;
};

const W = 50;
const H = 30;
const KNOB = 24;
/** Transforms don't flip with the layout: right to left, the knob slides the other way. */
const TRAVEL = (W - KNOB - (H - KNOB)) * (I18nManager.isRTL ? -1 : 1);

/** An on/off switch in the app's colors (the phone's own looks different everywhere). */
export function Switch({ value, onChange, accessibilityLabel }: Props) {
  const colors = useColors();
  const on = useDerivedValue(() => withSpring(value ? 1 : 0, motion.sheetSpring));

  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.get(), [0, 1], [colors.border, colors.primary]),
  }));
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: on.get() * TRAVEL }],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value }}
      hitSlop={8}
      onPress={() => onChange(!value)}
    >
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.knob, { backgroundColor: colors.surface }, knob]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: W,
    height: H,
    borderRadius: H / 2,
    justifyContent: 'center',
    paddingHorizontal: (H - KNOB) / 2,
  },
  knob: { width: KNOB, height: KNOB, borderRadius: KNOB / 2, ...shadow.knob },
});
