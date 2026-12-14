import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { motion, useColors } from '@/theme';

export type CheckState = 'open' | 'done' | 'mini' | 'skipped' | 'missed';

type Props = {
  state: CheckState;
  onPress: () => void;
  onLongPress?: () => void;
  label: string;
  hint?: string;
  size?: number;
  /** The habit's own color for a done day. Defaults to the primary moss. */
  accent?: string;
};

/** The big round check on a Today row. Springs when tapped. */
export function CheckButton({
  state,
  onPress,
  onLongPress,
  label,
  hint,
  size = 44,
  accent,
}: Props) {
  const colors = useColors();
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const filled = state === 'done' || state === 'mini';
  const bg =
    state === 'done' ? (accent ?? colors.primary) : state === 'mini' ? colors.mini : 'transparent';
  const border =
    state === 'open'
      ? colors.border
      : state === 'skipped' || state === 'missed'
        ? colors.missed
        : bg;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: filled }}
      accessibilityHint={hint ?? 'Long press for a small version, a rest day, or to mark it not done.'}
      hitSlop={8}
      onPress={() => {
        scale.set(withSequence(withSpring(0.85, motion.spring), withSpring(1, motion.spring)));
        onPress();
      }}
      onLongPress={onLongPress}
    >
      <Animated.View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: bg,
            borderColor: border,
          },
          animated,
        ]}
      >
        {filled ? (
          <Svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24">
            <Path
              d="M5 12.5l4.5 4.5L19 7.5"
              stroke={colors.onPrimary}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        ) : state === 'skipped' ? (
          <Svg width={size * 0.4} height={size * 0.4} viewBox="0 0 24 24">
            <Path d="M6 12h12" stroke={colors.inkFaint} strokeWidth={2.4} strokeLinecap="round" />
          </Svg>
        ) : state === 'missed' ? (
          <Svg width={size * 0.4} height={size * 0.4} viewBox="0 0 24 24">
            <Path
              d="M7 7l10 10M17 7L7 17"
              stroke={colors.inkFaint}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
          </Svg>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: { borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
