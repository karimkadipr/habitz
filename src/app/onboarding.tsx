import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, IconButton, RankBadge, Segmented, Text, TextField } from '@/components/ui';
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
        <View style={styles.progress} accessible accessibilityLabel={`Step ${step} of 3`}>
          {[1, 2, 3].map((n) => (
            <View
              key={n}
              style={[
                styles.progressStep,
                { backgroundColor: n <= step ? colors.primary : colors.surfaceAlt },
              ]}
            />
          ))}
        </View>

        {step === 1 ? (
          <>
            <Intro
              title="Which habits matter to you?"
              message="List a few. You'll work on them a little at a time."
            />
            <View style={styles.block}>
              {names.map((n, i) => (
                <TextField
                  key={i}
                  placeholder={['Read', 'Move my body', 'Write'][i] ?? 'Another habit'}
                  value={n}
                  onChangeText={(t) => setNames(names.map((x, j) => (j === i ? t : x)))}
                  autoFocus={i === 0}
                />
              ))}
              <Button
                label="Add another"
                variant="secondary"
                block
                onPress={() => setNames([...names, ''])}
              />
            </View>
            <View style={styles.actions}>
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
              <Button label="I'll set things up myself" variant="ghost" block onPress={skip} />
            </View>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Intro
              title="What matters most?"
              message="Put the most important habit first. When things slip, you'll bring that one back first."
            />
            <Card padded={false}>
              {habits.map((name, i) => (
                <View
                  key={name + i}
                  style={[
                    styles.orderRow,
                    i > 0 && {
                      borderTopColor: colors.border,
                      borderTopWidth: StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <RankBadge rank={i + 1} size={24} />
                  <Text variant="title" style={styles.flex} numberOfLines={1}>
                    {name}
                  </Text>
                  <IconButton
                    icon={{ ios: 'chevron.up', android: 'keyboard_arrow_up' }}
                    tone="plain"
                    disabled={i === 0}
                    accessibilityLabel={`Move ${name} up`}
                    onPress={() => setNames(moveItem(habits, i, i - 1))}
                  />
                  <IconButton
                    icon={{ ios: 'chevron.down', android: 'keyboard_arrow_down' }}
                    tone="plain"
                    disabled={i === habits.length - 1}
                    accessibilityLabel={`Move ${name} down`}
                    onPress={() => setNames(moveItem(habits, i, i + 1))}
                  />
                </View>
              ))}
            </Card>
            <View style={styles.actions}>
              <Button label="Next" size="lg" block onPress={() => setStep(3)} />
              <Button label="Back" variant="ghost" block onPress={() => setStep(1)} />
            </View>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Intro
              title="Start small."
              message="How many do you want to start with? The rest wait in the queue until these feel steady."
            />
            <View style={styles.block}>
              <Segmented
                accessibilityLabel="Habits to start with"
                options={Array.from({ length: maxStart }, (_, i) => ({
                  value: i + 1,
                  label: String(i + 1),
                }))}
                value={starting}
                onChange={setStartCount}
              />
              <Card padded={false}>
                {habits.map((name, i) => (
                  <View
                    key={name + i}
                    style={[
                      styles.orderRow,
                      i > 0 && {
                        borderTopColor: colors.border,
                        borderTopWidth: StyleSheet.hairlineWidth,
                      },
                    ]}
                  >
                    <RankBadge rank={i + 1} size={24} focus={false} />
                    <Text
                      variant="title"
                      color={i < starting ? 'ink' : 'inkMuted'}
                      style={styles.flex}
                      numberOfLines={1}
                    >
                      {name}
                    </Text>
                    <Text variant="label" color={i < starting ? 'primary' : 'inkMuted'}>
                      {i < starting ? 'Starts today' : 'In the queue'}
                    </Text>
                  </View>
                ))}
              </Card>
              <Text variant="label" color="inkMuted">
                Two minutes counts. You can pick an icon and a color for each habit later.
              </Text>
            </View>
            <View style={styles.actions}>
              <Button label="Let's begin" size="lg" block onPress={finish} />
              <Button
                label="Back"
                variant="ghost"
                block
                onPress={() => setStep(habits.length > 1 ? 2 : 1)}
              />
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Intro({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.intro}>
      <Text variant="display" accessibilityRole="header">
        {title}
      </Text>
      <Text variant="statement" color="inkMuted">
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: space.gutter,
    paddingTop: space.lg,
    paddingBottom: space.xxxl,
    gap: space.section,
  },
  progress: { flexDirection: 'row', gap: space.xs },
  progressStep: { flex: 1, height: 4, borderRadius: 2 },
  intro: { gap: space.md },
  block: { gap: space.md },
  actions: { gap: space.xs },
  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
    paddingLeft: space.lg,
    paddingRight: space.sm,
  },
  flex: { flex: 1 },
});
