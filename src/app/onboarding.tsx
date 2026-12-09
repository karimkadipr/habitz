import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, Chip, RankBadge, Text, TextField } from '@/components/ui';
import { createHabit, updateSettings } from '@/db/repo';
import { moveItem } from '@/engine/rules';
import { useToday } from '@/store/today';
import { HABIT_COLOR_KEYS, space, useColors } from '@/theme';

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

/** 1. list your habits → 2. order them → 3. choose how many to start with. */
export default function OnboardingScreen() {
  const colors = useColors();
  const today = useToday();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [names, setNames] = useState<string[]>(['', '', '']);
  const [startCount, setStartCount] = useState(2);

  const habits = names.map((n) => n.trim()).filter(Boolean);
  const maxStart = Math.min(3, habits.length);
  const starting = Math.min(startCount, maxStart);

  const finish = () => {
    habits.forEach((name, i) =>
      createHabit(
        // Each one gets its own color; icon and color can be changed in the editor.
        { name, color: HABIT_COLOR_KEYS[i % HABIT_COLOR_KEYS.length], scheduleDays: ALL_DAYS },
        { state: i < starting ? 'active' : 'queued', today },
      ),
    );
    updateSettings({ onboarded: true });
    router.replace('/');
  };

  const skip = () => {
    updateSettings({ onboarded: true });
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Text variant="overline" color="inkMuted">
          Step {step} of 3
        </Text>

        {step === 1 ? (
          <>
            <Text variant="display">Which habits matter to you?</Text>
            <Text variant="statement" color="inkMuted">
              List a few. You&apos;ll work on them a little at a time.
            </Text>
            {names.map((n, i) => (
              <TextField
                key={i}
                placeholder={['Read', 'Move my body', 'Write'][i] ?? 'Another habit'}
                value={n}
                onChangeText={(t) => setNames(names.map((x, j) => (j === i ? t : x)))}
                autoFocus={i === 0}
              />
            ))}
            <Button label="Add another" variant="ghost" onPress={() => setNames([...names, ''])} />
            <Button
              label="Next"
              size="lg"
              block
              disabled={habits.length === 0}
              onPress={() => {
                setNames(habits);
                setStep(habits.length > 1 ? 2 : 3);
              }}
            />
            <Button label="I'll set things up myself" variant="ghost" onPress={skip} />
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Text variant="display">What matters most?</Text>
            <Text variant="statement" color="inkMuted">
              Put the most important habit first. When things slip, you&apos;ll bring that one back
              first.
            </Text>
            {habits.map((name, i) => (
              <Card key={name + i} style={styles.orderRow}>
                <RankBadge rank={i + 1} />
                <Text variant="title" style={styles.flex}>
                  {name}
                </Text>
                <Button
                  label="Up"
                  variant="ghost"
                  disabled={i === 0}
                  accessibilityHint={`Move ${name} up`}
                  onPress={() => setNames(moveItem(habits, i, i - 1))}
                />
                <Button
                  label="Down"
                  variant="ghost"
                  disabled={i === habits.length - 1}
                  accessibilityHint={`Move ${name} down`}
                  onPress={() => setNames(moveItem(habits, i, i + 1))}
                />
              </Card>
            ))}
            <Button label="Next" size="lg" block onPress={() => setStep(3)} />
            <Button label="Back" variant="ghost" onPress={() => setStep(1)} />
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Text variant="display">Start small.</Text>
            <Text variant="statement" color="inkMuted">
              How many do you want to start with? The rest wait in the queue until these feel
              steady.
            </Text>
            <View style={styles.chips}>
              {Array.from({ length: maxStart }, (_, i) => i + 1).map((n) => (
                <Chip
                  key={n}
                  label={String(n)}
                  tone="primary"
                  selected={starting === n}
                  onPress={() => setStartCount(n)}
                />
              ))}
            </View>
            <Card tone="inset">
              {habits.map((name, i) => (
                <Text key={name + i} color={i < starting ? 'ink' : 'inkMuted'}>
                  {i + 1}. {name} · {i < starting ? 'starting today' : 'in the queue'}
                </Text>
              ))}
            </Card>
            <Text variant="label" color="inkMuted">
              Start small: two minutes counts. You can pick an icon and a color for each habit
              later.
            </Text>
            <Button label="Let's begin" size="lg" block onPress={finish} />
            <Button
              label="Back"
              variant="ghost"
              onPress={() => setStep(habits.length > 1 ? 2 : 1)}
            />
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: space.xl, gap: space.lg, paddingBottom: space.xxl * 2 },
  orderRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', gap: space.sm },
});
