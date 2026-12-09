import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { needOptions } from '@/components/habit/slipNeeds';
import { Button, Chip, Text, TextField } from '@/components/ui';
import { readHabitNow, readLogsNow, setLog } from '@/db/repo';
import { useToday } from '@/store/today';
import { space, useColors } from '@/theme';

/** Break mode: log a slip and the need behind it. No judgement, just data. */
export default function SlipSheet() {
  const colors = useColors();
  const { habitId } = useLocalSearchParams<{ habitId: string }>();
  const today = useToday();
  // Read synchronously: a form sheet sized to its content must render it on the first pass.
  const [habit] = useState(() => readHabitNow(habitId));
  const [options] = useState(() => needOptions(habitId, readLogsNow(habitId)));
  const [need, setNeed] = useState('');
  if (!habit) return null;

  const save = () => {
    setLog(habit.id, today, 'missed', need);
    if (router.canGoBack()) router.back();
  };

  return (
    <View style={[styles.sheet, { backgroundColor: colors.bg }]}>
      <Text variant="overline" color="inkMuted">
        {habit.name}
      </Text>
      <Text variant="title">What were you needing just then?</Text>
      <Text color="inkMuted">
        A slip is information. Knowing the need helps you meet it another way.
      </Text>
      <View style={styles.chips}>
        {options.map((n) => (
          <Chip
            key={n}
            label={n}
            tone="focus"
            selected={need === n}
            onPress={() => setNeed(need === n ? '' : n)}
          />
        ))}
      </View>
      <TextField
        label="Or in your words"
        placeholder="A break from work"
        value={need}
        onChangeText={setNeed}
      />
      <View style={styles.actions}>
        <Button label="Log it" size="lg" block onPress={save} />
        <Button
          label="Cancel"
          variant="ghost"
          block
          onPress={() => router.canGoBack() && router.back()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { padding: space.xl, paddingTop: space.xxl, gap: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  actions: { gap: space.sm, marginTop: space.sm },
});
