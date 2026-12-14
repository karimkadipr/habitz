import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import type { Habit, Suggestion } from '@/engine/types';
import { useT } from '@/i18n';
import { radius, space, useColors } from '@/theme';

import { suggestionCopy } from './suggestionCopy';

type Props = { suggestion: Suggestion; habit: Habit; onPress: () => void };

/** Quiet reminder of a pending suggestion, after its sheet was closed. */
export function SuggestionBanner({ suggestion, habit, onPress }: Props) {
  const colors = useColors();
  const t = useT();
  const copy = suggestionCopy(suggestion, habit);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={t.today.suggestionHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.banner,
        { backgroundColor: colors.primarySoft, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={styles.body}>
        <Text variant="overline" color="primary">
          {copy.overline}
        </Text>
        <Text variant="title">{copy.title}</Text>
      </View>
      <Text variant="button" color="primary">
        {t.today.suggestionOpen}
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
