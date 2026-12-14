import { type ReactNode, useEffect, useEffectEvent, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  useAnimatedKeyboard,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useT } from '@/i18n';
import { motion, radius, space, useColors } from '@/theme';

/** Hidden under the screen's bottom edge, so the opening spring never shows a gap. */
const OVERSHOOT = 48;

type Props = {
  /** Set to false to slide the sheet away; `onClosed` runs once it is gone. */
  open: boolean;
  /** Tap outside, drag down, or the back button. The owner decides and sets `open`. */
  onRequestClose: () => void;
  onClosed?: () => void;
  /** False: only the sheet's own buttons can close it. */
  dismissible?: boolean;
  accessibilityLabel?: string;
  children: ReactNode;
};

/**
 * Keystone's bottom sheet. Slides up on a spring over a dimmed screen,
 * follows the finger when dragged, and slides away on drag, tap outside or back.
 * Render it inside an absolutely filled parent (the overlay host or a transparent route).
 */
export function Sheet({
  open,
  onRequestClose,
  onClosed,
  dismissible = true,
  accessibilityLabel,
  children,
}: Props) {
  const t = useT();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const keyboard = useAnimatedKeyboard();

  /** Measured sheet height; until then the sheet waits off screen. */
  const [measured, setMeasured] = useState(0);
  const height = useSharedValue(screenHeight);
  const offset = useSharedValue(screenHeight);
  const drag = useSharedValue(0);

  const closed = useEffectEvent(() => onClosed?.());
  const back = useEffectEvent(() => {
    if (dismissible) onRequestClose();
  });

  useEffect(() => {
    if (!measured) return;
    if (open) {
      offset.set(withSpring(0, motion.sheetSpring));
    } else {
      offset.set(
        withTiming(
          measured + OVERSHOOT,
          { duration: motion.sheetExit, easing: Easing.in(Easing.cubic) },
          (finished) => {
            if (finished) scheduleOnRN(closed);
          },
        ),
      );
    }
  }, [open, measured, offset]);

  // Android back closes the sheet before it reaches the screen behind.
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => sub.remove();
  }, [open]);

  const pan = usePanGesture({
    enabled: dismissible && open,
    activeOffsetY: [-12, 12],
    failOffsetX: [-24, 24],
    onUpdate: (e) => {
      'worklet';
      // Pulling up past the top meets resistance; pulling down follows the finger.
      drag.set(e.translationY > 0 ? e.translationY : e.translationY / 6);
    },
    onDeactivate: (e) => {
      'worklet';
      const far = e.translationY > height.get() * 0.28;
      const flung = e.velocityY > 900;
      if (far || flung) {
        offset.set(offset.get() + drag.get());
        drag.set(0);
        scheduleOnRN(onRequestClose);
      } else {
        drag.set(withSpring(0, motion.sheetSpring));
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.get() + drag.get() - keyboard.height.get() }],
  }));

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(offset.get() + drag.get(), [0, height.get()], [1, 0], 'clamp'),
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, scrimStyle]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={dismissible ? onRequestClose : undefined}
          accessibilityRole="button"
          accessibilityLabel={t.sheets.close}
          importantForAccessibility={dismissible ? 'yes' : 'no-hide-descendants'}
        />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height - OVERSHOOT;
            height.set(h);
            if (!measured) {
              offset.set(h + OVERSHOOT);
              setMeasured(h);
            }
          }}
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              maxHeight: screenHeight - insets.top - space.xl + OVERSHOOT,
              paddingBottom: insets.bottom + space.lg + OVERSHOOT,
            },
            sheetStyle,
          ]}
        >
          <View style={styles.grabberZone}>
            <View style={[styles.grabber, { backgroundColor: colors.border }]} />
          </View>
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: -OVERSHOOT,
    borderTopStartRadius: radius.xl,
    borderTopEndRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
    paddingHorizontal: space.gutter + space.xs,
  },
  grabberZone: { alignItems: 'center', paddingTop: space.sm, paddingBottom: space.md },
  grabber: { width: 40, height: 5, borderRadius: radius.pill },
});
