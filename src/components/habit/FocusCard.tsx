import { StyleSheet, View } from 'react-native';

import { Button, Card, Text } from '@/components/ui';
import type { Habit } from '@/engine/types';
import { space } from '@/theme';

type Props = {
  habit: Habit;
  onDoMini: () => void;
};

/** The one habit to bring back today. Warm, never alarming. */
export function FocusCard({ habit, onDoMini }: Props) {
  if (habit.kind === 'break') {
    const friction = habit.environment?.find((e) => !e.done)?.text;
    return (
      <Card tone="focus">
        <Text variant="overline" color="inkMuted">
          A fresh day
        </Text>
        <Text variant="statement">{habit.name} got you. Today is a fresh day.</Text>
        <Text color="inkMuted">
          {friction
            ? `Make it a little harder today: ${friction}.`
            : 'What could make it a little harder today?'}
        </Text>
      </Card>
    );
  }
  return (
    <Card tone="focus">
      <Text variant="overline" color="inkMuted">
        Bring it back
      </Text>
      <Text variant="statement">{habit.name} slipped. Let&apos;s bring it back today.</Text>
      <Text color="inkMuted">A small version counts. Even two minutes.</Text>
      <View style={styles.actions}>
        <Button label="Did a small version" variant="secondary" onPress={onDoMini} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', marginTop: space.sm },
});
