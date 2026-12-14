import { StyleSheet, View } from 'react-native';

import { Button, Card, Text } from '@/components/ui';
import type { Habit } from '@/engine/types';
import { useT } from '@/i18n';
import { space } from '@/theme';

type Props = {
  habit: Habit;
  onDoMini: () => void;
};

/** The one habit to bring back today. Warm, never alarming. */
export function FocusCard({ habit, onDoMini }: Props) {
  const t = useT();
  if (habit.kind === 'break') {
    const friction = habit.environment?.find((e) => !e.done)?.text;
    return (
      <Card tone="focus">
        <Text variant="overline" color="inkMuted">
          {t.today.focusBreakOverline}
        </Text>
        <Text variant="statement">{t.today.focusBreakTitle(habit.name)}</Text>
        <Text color="inkMuted">
          {friction ? t.today.focusBreakFriction(friction) : t.today.focusBreakNoFriction}
        </Text>
      </Card>
    );
  }
  return (
    <Card tone="focus">
      <Text variant="overline" color="inkMuted">
        {t.today.focusOverline}
      </Text>
      <Text variant="statement">{t.today.focusTitle(habit.name)}</Text>
      <Text color="inkMuted">
        {habit.smallVersion
          ? t.today.focusSmallVersion(habit.smallVersion)
          : t.today.focusSmallVersionDefault}
      </Text>
      <View style={styles.actions}>
        <Button label={t.today.didSmallVersion} variant="secondary" onPress={onDoMini} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', marginTop: space.xs },
});
