import { useState } from 'react';
import { I18nManager, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { motion, radius, shadow, space, useColors, useIsDark } from '@/theme';

import { Text } from './Text';

type Option<T> = { value: T; label: string };

type Props<T> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
};

/** One choice out of a few, with a thumb that slides to the selection. */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: Props<T>) {
  const colors = useColors();
  // Light: white thumb on a sunken track. Dark: a raised, lighter thumb on the card color.
  const dark = useIsDark();
  const trackBg = dark ? colors.surface : colors.surfaceAlt;
  const thumbBg = dark ? colors.border : colors.surface;
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const segment = width / options.length;
  // Transforms don't flip with the layout: right to left, the thumb slides the other way.
  const direction = I18nManager.isRTL ? -1 : 1;

  const thumb = useAnimatedStyle(() => ({
    width: segment,
    transform: [{ translateX: withSpring(direction * index * segment, motion.sheetSpring) }],
  }));

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width - PAD * 2)}
      style={[styles.track, { backgroundColor: trackBg }]}
    >
      {width > 0 ? (
        <Animated.View
          style={[styles.thumb, shadow.card, { backgroundColor: thumbBg }, thumb]}
        />
      ) : null}
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={o.label}
            onPress={() => onChange(o.value)}
            style={styles.segment}
          >
            <Text variant="button" color={selected ? 'ink' : 'inkMuted'} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const PAD = 3;

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: radius.md, padding: PAD },
  thumb: {
    position: 'absolute',
    top: PAD,
    bottom: PAD,
    start: PAD,
    borderRadius: radius.md - PAD,
  },
  segment: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.sm,
  },
});
