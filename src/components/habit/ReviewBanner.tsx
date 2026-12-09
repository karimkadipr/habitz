import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { radius, space, useColors } from '@/theme';

/** Shown on Today while the weekly review is due. */
export function ReviewBanner({ onPress }: { onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens the weekly review"
      onPress={onPress}
      style={({ pressed }) => [
        styles.banner,
        { backgroundColor: colors.surfaceAlt, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={styles.body}>
        <Text variant="overline" color="inkMuted">
          Weekly review
        </Text>
        <Text variant="title">Five minutes to look back and plan the week</Text>
      </View>
      <Text variant="button" color="primary">
        Start
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.lg,
    paddingHorizontal: space.lg + space.xxs,
    borderRadius: radius.lg,
  },
  body: { flex: 1, gap: space.xs + space.xxs },
});
