import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { needOptions } from '@/components/habit/slipNeeds';
import { SheetHeader } from '@/components/sheet/OverlayHost';
import { RouteSheet } from '@/components/sheet/RouteSheet';
import { Button, Chip, TextField } from '@/components/ui';
import { readHabitNow, readLogsNow, setLog } from '@/db/repo';
import { useToday } from '@/store/today';
import { space } from '@/theme';

/** Break mode: log a slip and the need behind it. No judgement, just data. */
export default function SlipSheet() {
  const { habitId } = useLocalSearchParams<{ habitId: string }>();
  const today = useToday();
  // Read synchronously: the sheet measures its content on the first pass.
  const [habit] = useState(() => readHabitNow(habitId));
  const [options] = useState(() => needOptions(habitId, readLogsNow(habitId)));
  const [need, setNeed] = useState('');
  if (!habit) return null;

  return (
    <RouteSheet accessibilityLabel={`Log a slip for ${habit.name}`}>
      {(close) => (
        <View style={styles.body}>
          <SheetHeader
            overline={habit.name}
            title="What were you needing just then?"
            message="A slip is information. Knowing the need helps you meet it another way."
          />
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
            <Button
              label="Log it"
              size="lg"
              block
              onPress={() => close(() => setLog(habit.id, today, 'missed', need))}
            />
            <Button label="Cancel" variant="ghost" block onPress={() => close()} />
          </View>
        </View>
      )}
    </RouteSheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  actions: { gap: space.sm },
});
