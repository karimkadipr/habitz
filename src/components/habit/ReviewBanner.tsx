import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { useT } from '@/i18n';
import { radius, space, useColors } from '@/theme';

/** Shown on Today while the weekly review is due. */
export function ReviewBanner({ onPress }: { onPress: () => void }) {
  const colors = useColors();
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={t.today.reviewHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.banner,
        { backgroundColor: colors.surfaceAlt, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={styles.body}>
        <Text variant="overline" color="inkMuted">
          {t.today.reviewOverline}
        </Text>
        <Text variant="title">{t.today.reviewTitle}</Text>
      </View>
      <Text variant="button" color="primary">
        {t.today.reviewStart}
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
