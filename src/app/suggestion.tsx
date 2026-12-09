import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { suggestionCopy } from '@/components/habit/suggestionCopy';
import { Button, Text } from '@/components/ui';
import { dismissSuggestion, readHabitNow } from '@/db/repo';
import { suggestionKey } from '@/engine/rules';
import type { Suggestion } from '@/engine/types';
import { acceptSuggestion } from '@/store/actions';
import { useToday } from '@/store/today';
import { space, useColors } from '@/theme';

type Params = { kind: Suggestion['kind']; habitId: string };

/** Native form sheet: title, serif message, one primary + one secondary action. */
export default function SuggestionSheet() {
  const colors = useColors();
  const { kind, habitId } = useLocalSearchParams<Params>();
  const today = useToday();
  // Read synchronously: a form sheet sized to its content must render it on the first pass.
  const [habit] = useState(() => readHabitNow(habitId));
  if (!habit) return null;

  const suggestion = { kind, habitId } as Suggestion;
  const copy = suggestionCopy(suggestion, habit);

  const close = () => {
    if (router.canGoBack()) router.back();
  };

  const accept = () => {
    acceptSuggestion(suggestion, habit, today);
    close();
  };

  const decline = () => {
    dismissSuggestion(suggestionKey(suggestion), today);
    close();
  };

  return (
    <View style={[styles.sheet, { backgroundColor: colors.bg }]}>
      <Text variant="overline" color="inkMuted">
        {copy.overline}
      </Text>
      <Text variant="title">{copy.title}</Text>
      <Text variant="statement">{copy.message}</Text>
      <View style={styles.actions}>
        <Button label={copy.primary} size="lg" block onPress={accept} />
        <Button label={copy.secondary} variant="ghost" block onPress={decline} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { padding: space.xl, paddingTop: space.xxl, gap: space.md },
  actions: { gap: space.sm, marginTop: space.md },
});
