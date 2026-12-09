import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { suggestionCopy } from '@/components/habit/suggestionCopy';
import { SheetHeader } from '@/components/sheet/OverlayHost';
import { RouteSheet } from '@/components/sheet/RouteSheet';
import { Button, Text } from '@/components/ui';
import { dismissSuggestion, readHabitNow } from '@/db/repo';
import { suggestionKey } from '@/engine/rules';
import type { Suggestion } from '@/engine/types';
import { acceptSuggestion } from '@/store/actions';
import { useToday } from '@/store/today';
import { space } from '@/theme';

type Params = { kind: Suggestion['kind']; habitId: string };

/** Keystone sheet: title, serif message, one primary + one secondary action. */
export default function SuggestionSheet() {
  const { kind, habitId } = useLocalSearchParams<Params>();
  const today = useToday();
  // Read synchronously: the sheet measures its content on the first pass.
  const [habit] = useState(() => readHabitNow(habitId));
  if (!habit) return null;

  const suggestion = { kind, habitId } as Suggestion;
  const copy = suggestionCopy(suggestion, habit);

  return (
    <RouteSheet accessibilityLabel={copy.title}>
      {(close) => (
        <View style={styles.body}>
          <SheetHeader overline={copy.overline} title={copy.title} />
          <Text variant="statement" color="inkMuted">
            {copy.message}
          </Text>
          <View style={styles.actions}>
            <Button
              label={copy.primary}
              size="lg"
              block
              onPress={() => close(() => acceptSuggestion(suggestion, habit, today))}
            />
            <Button
              label={copy.secondary}
              variant="ghost"
              block
              onPress={() => close(() => dismissSuggestion(suggestionKey(suggestion), today))}
            />
          </View>
        </View>
      )}
    </RouteSheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.lg },
  actions: { gap: space.sm },
});
