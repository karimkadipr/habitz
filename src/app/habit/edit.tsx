import { format, nextMonday } from 'date-fns';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { HabitIcon } from '@/components/habit/HabitIcon';
import { IntentionStepper } from '@/components/habit/IntentionStepper';
import { ColorPicker, IconPicker } from '@/components/habit/LookPicker';
import { Button, Chip, DayPicker, SectionHeader, Text, TextField } from '@/components/ui';
import type { HabitWithMeta } from '@/db/mappers';
import { HEALTH_METRIC_KEYS, HEALTH_METRICS, healthGoalLabel, validGoal } from '@/engine/health';
import type { EnvironmentStep, HabitKind, HealthMetric } from '@/engine/types';
import { createHabit, deleteHabit, updateHabit } from '@/db/repo';
import { anchorOptions } from '@/engine/stacking';
import { addDaysKey, fromDateKey, toDateKey } from '@/lib/date';
import { healthSource } from '@/lib/health';
import { DEFAULT_HABIT_ICON, type HabitIcon as HabitIconKey } from '@/lib/habitIcons';
import { ensureNotificationPermission } from '@/lib/notifications';
import { formatTime, parseTime, REMINDER_PRESETS, STACK_NUDGE_MINUTES } from '@/lib/reminderPlan';
import { useKeystone } from '@/store/useKeystone';
import { type HabitColor, nextFreeColor, space, useColors } from '@/theme';

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

/** Add or edit a habit. `?id=` edits an existing one. */
export default function HabitEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const data = useKeystone();
  const habit = id ? data.habits.find((h) => h.id === id) : undefined;

  // Wait for the live query before seeding the form.
  if (id && !habit) return null;

  const activeCount = data.habits.filter((h) => h.state === 'active').length;
  return (
    <EditorForm
      key={habit?.id ?? 'new'}
      habit={habit}
      habits={data.habits}
      today={data.today}
      slotFree={activeCount < data.maxActive}
      noneActive={activeCount === 0}
      defaultReminder={data.defaultReminderTime}
    />
  );
}

function EditorForm({
  habit,
  habits,
  today,
  slotFree,
  noneActive,
  defaultReminder,
}: {
  habit?: HabitWithMeta;
  habits: HabitWithMeta[];
  today: string;
  slotFree: boolean;
  noneActive: boolean;
  defaultReminder: string | null;
}) {
  const colors = useColors();
  const [name, setName] = useState(habit?.name ?? '');
  const [why, setWhy] = useState(habit?.why ?? '');
  const [identity, setIdentity] = useState(habit?.identity ?? '');
  const [icon, setIcon] = useState<HabitIconKey>(habit?.icon ?? DEFAULT_HABIT_ICON);
  const [color, setColor] = useState<HabitColor>(
    // A new habit gets the first color no other habit wears yet.
    () =>
      habit?.color ??
      nextFreeColor(habits.filter((h) => h.state !== 'archived').map((h) => h.color)),
  );
  const [anchorId, setAnchorId] = useState<string | null>(habit?.anchorId ?? null);
  const [cue, setCue] = useState(habit?.cue ?? '');
  const [reward, setReward] = useState(habit?.reward ?? '');
  const [kind, setKind] = useState<HabitKind>(habit?.kind ?? 'build');
  const [environment, setEnvironment] = useState<EnvironmentStep[]>(habit?.environment ?? []);
  const [bundle, setBundle] = useState(habit?.bundle ?? '');
  const [need, setNeed] = useState(habit?.need ?? '');
  const [cost, setCost] = useState(habit?.costAmount ? String(habit.costAmount) : '');
  const [costUnit, setCostUnit] = useState(habit?.costUnit ?? '');
  const [healthMetric, setHealthMetric] = useState<HealthMetric | null>(
    habit?.healthMetric ?? null,
  );
  const [healthGoal, setHealthGoal] = useState(habit?.healthGoal ? String(habit.healthGoal) : '');
  const [days, setDays] = useState<number[]>(habit?.scheduleDays ?? ALL_DAYS);
  const [plannedStart, setPlannedStart] = useState<string | null>(habit?.plannedStart ?? null);
  const [startNow, setStartNow] = useState(!habit && noneActive);

  const isNew = !habit;
  const showStart = isNew ? !startNow : habit.state === 'queued';
  const [reminder, setReminder] = useState(
    habit ? (habit.reminderTime ?? '') : (defaultReminder ?? ''),
  );
  const parsedReminder = parseTime(reminder);
  const reminderInvalid = reminder.trim() !== '' && !parsedReminder;
  const isBreak = kind === 'break';
  const goalNumber = Number(healthGoal.replace(',', '.'));
  const healthInvalid = !isBreak && !!healthMetric && !validGoal(healthMetric, goalNumber);
  const costAmount = cost.trim() === '' ? null : Number(cost.replace(',', '.'));
  const costInvalid = costAmount !== null && !(costAmount >= 0);
  const canSave = name.trim().length > 0 && !reminderInvalid && !costInvalid && !healthInvalid;

  const anchors = anchorOptions(habit?.id ?? null, habits);
  const anchor = isBreak ? undefined : anchors.find((h) => h.id === anchorId);
  const after = anchor?.name ?? (cue.trim() || null);
  const action = name.trim();

  const startOptions: { label: string; value: string | null }[] = [
    { label: 'When a slot frees up', value: null },
    { label: `Next Monday`, value: toDateKey(nextMonday(fromDateKey(today))) },
    { label: 'In 2 weeks', value: addDaysKey(today, 14) },
  ];
  if (plannedStart && !startOptions.some((o) => o.value === plannedStart)) {
    startOptions.push({ label: format(fromDateKey(plannedStart), 'MMM d'), value: plannedStart });
  }

  const save = () => {
    if (!canSave) return;
    const input = {
      name,
      icon,
      color,
      kind,
      why,
      identity,
      environment,
      // Stacking and bundling are for habits you build.
      anchorId: !isBreak && anchor ? anchor.id : null,
      cue: isBreak ? null : cue,
      reward: isBreak ? null : reward,
      bundle: isBreak ? null : bundle,
      need: isBreak ? need : null,
      costAmount: isBreak ? costAmount : null,
      costUnit: isBreak ? costUnit : null,
      healthMetric: isBreak ? null : healthMetric,
      healthGoal: !isBreak && healthMetric ? goalNumber : null,
      scheduleDays: days,
      plannedStart: showStart ? plannedStart : null,
      reminderTime: parsedReminder ? formatTime(parsedReminder.hour, parsedReminder.minute) : null,
    };
    if (habit) updateHabit(habit.id, input);
    else createHabit(input, { state: startNow ? 'active' : 'queued', today });
    router.back();
    const linked = !isBreak && healthMetric && healthMetric !== habit?.healthMetric;
    if (linked && healthSource.name) {
      healthSource.requestAccess([healthMetric]).then((ok) => {
        if (!ok) {
          Alert.alert(
            `${healthSource.name} is off`,
            `Allow Keystone to read ${HEALTH_METRICS[healthMetric].label.toLowerCase()} in ${healthSource.name} so this habit can check itself off.`,
          );
        }
      });
    }
    // Reminders and stack nudges both need permission; ask the first time either is set.
    if (parsedReminder || (anchor && !isBreak)) {
      ensureNotificationPermission().then((granted) => {
        if (!granted) {
          Alert.alert(
            'Reminders are off',
            'Allow notifications for Keystone in your phone settings to get reminders.',
          );
        }
      });
    }
  };

  const confirmDelete = () => {
    if (!habit) return;
    Alert.alert(`Delete "${habit.name}"?`, 'Its whole history will be removed from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteHabit(habit.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen options={{ title: isNew ? 'New habit' : 'Edit habit' }} />
      <ScrollView
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {isNew ? (
          <View style={styles.chips}>
            <Chip
              label="Build a habit"
              tone="primary"
              selected={!isBreak}
              onPress={() => setKind('build')}
            />
            <Chip
              label="Break a habit"
              tone="primary"
              selected={isBreak}
              onPress={() => setKind('break')}
            />
          </View>
        ) : null}
        <View style={styles.nameRow}>
          <HabitIcon icon={icon} color={color} size={56} />
          <View style={styles.grow}>
            <TextField
              label={isBreak ? 'Habit to break' : 'Habit'}
              placeholder={isBreak ? 'Scrolling in bed' : 'Read'}
              value={name}
              onChangeText={setName}
              autoFocus={isNew}
              returnKeyType="next"
            />
          </View>
        </View>

        <SectionHeader title="Color" />
        <ColorPicker value={color} onChange={setColor} />
        <SectionHeader title="Icon" />
        <IconPicker value={icon} color={color} onChange={setIcon} />

        <TextField
          label="Why it matters (optional)"
          placeholder={isBreak ? 'I want to sleep well again.' : 'I want to be someone who reads.'}
          value={why}
          onChangeText={setWhy}
          serif
          multiline
        />

        <TextField
          label="Who you're becoming (optional)"
          placeholder={isBreak ? 'Someone who sleeps well' : 'Reader'}
          value={identity}
          onChangeText={setIdentity}
          hint={
            isBreak
              ? 'Every day you stay clear is a vote for this person.'
              : 'Every day you show up is a vote for this person.'
          }
        />

        {isBreak ? (
          <>
            <SectionHeader title="The need behind it" />
            <TextField
              label="What need is this filling? (optional)"
              placeholder="Winding down after a long day"
              value={need}
              onChangeText={setNeed}
              multiline
              hint="Meet the need another way and the habit loses its pull."
            />

            <SectionHeader title="Make it harder" />
            <Text variant="label" color="inkMuted">
              Add friction: small changes that put more steps between you and the habit.
            </Text>
            <StepListEditor
              steps={environment}
              onChange={setEnvironment}
              placeholder="Charge the phone in the kitchen"
            />

            <SectionHeader title="What one slip costs (optional)" />
            <View style={styles.row}>
              <View style={styles.grow}>
                <TextField
                  label="Amount"
                  placeholder="6"
                  value={cost}
                  onChangeText={setCost}
                  keyboardType="decimal-pad"
                  hint={costInvalid ? 'Use a number, like 6 or 1.5.' : undefined}
                />
              </View>
              <View style={styles.grow}>
                <TextField
                  label="Unit"
                  placeholder="€ or minutes"
                  value={costUnit}
                  onChangeText={setCostUnit}
                />
              </View>
            </View>
          </>
        ) : (
          <>
            <SectionHeader title="Cue and reward" />
            <Text variant="label" color="inkMuted">
              Tie it to something you already do, and give yourself something to look forward to.
            </Text>
            {anchors.length > 0 ? (
              <>
                <Text variant="label">After another habit</Text>
                <View style={styles.chips}>
                  <Chip label="None" selected={!anchor} onPress={() => setAnchorId(null)} />
                  {anchors.map((h) => (
                    <Chip
                      key={h.id}
                      label={h.name}
                      tone="primary"
                      selected={anchor?.id === h.id}
                      onPress={() => setAnchorId(h.id)}
                    />
                  ))}
                </View>
              </>
            ) : null}
            {anchor ? null : (
              <TextField
                label={anchors.length > 0 ? 'Or after… (optional)' : 'After… (optional)'}
                placeholder="I pour my morning coffee"
                value={cue}
                onChangeText={setCue}
              />
            )}
            <TextField
              label="Then, as a reward (optional)"
              placeholder="A slow coffee on the balcony"
              value={reward}
              onChangeText={setReward}
            />
            {(after || reward.trim()) && action ? (
              <IntentionStepper
                steps={{ after, action, then: reward.trim() || null, stacked: !!anchor }}
              />
            ) : null}

            <SectionHeader title="Make it easy" />
            <Text variant="label" color="inkMuted">
              Set up your surroundings so the habit is the obvious thing to do.
            </Text>
            <StepListEditor
              steps={environment}
              onChange={setEnvironment}
              placeholder="Put the book on the pillow"
            />
            <TextField
              label="Pair it with something you enjoy (optional)"
              placeholder="Only listen to my podcast while I walk"
              value={bundle}
              onChangeText={setBundle}
            />

            {Platform.OS !== 'web' ? (
              <>
                <SectionHeader title="Check off automatically" />
                <Text variant="label" color="inkMuted">
                  Use your phone’s health data: the habit is marked done once today’s total reaches
                  the goal. It never marks a day as missed.
                </Text>
                <View style={styles.chips}>
                  <Chip
                    label="Off"
                    selected={!healthMetric}
                    onPress={() => setHealthMetric(null)}
                  />
                  {HEALTH_METRIC_KEYS.map((m) => (
                    <Chip
                      key={m}
                      label={HEALTH_METRICS[m].label}
                      tone="primary"
                      selected={healthMetric === m}
                      onPress={() => {
                        setHealthMetric(m);
                        if (m !== healthMetric)
                          setHealthGoal(String(HEALTH_METRICS[m].defaultGoal));
                      }}
                    />
                  ))}
                </View>
                {healthMetric ? (
                  <TextField
                    label={`Goal (${HEALTH_METRICS[healthMetric].unit})`}
                    value={healthGoal}
                    onChangeText={setHealthGoal}
                    keyboardType="decimal-pad"
                    hint={
                      healthInvalid
                        ? `Between ${HEALTH_METRICS[healthMetric].min} and ${HEALTH_METRICS[healthMetric].max.toLocaleString('en-US')}.`
                        : healthMetric === 'sleepHours'
                          ? `Done once last night's sleep reaches ${healthGoalLabel(healthMetric, goalNumber)}.`
                          : `Done once today reaches ${healthGoalLabel(healthMetric, goalNumber)}.`
                    }
                  />
                ) : null}
              </>
            ) : null}
          </>
        )}

        <SectionHeader title="Days" />
        <DayPicker value={days} onChange={setDays} />

        <SectionHeader title="Reminder" />
        <View style={styles.chips}>
          <Chip label="Off" selected={reminder.trim() === ''} onPress={() => setReminder('')} />
          {REMINDER_PRESETS.map((t) => (
            <Chip
              key={t}
              label={t}
              tone="primary"
              selected={reminder === t}
              onPress={() => setReminder(t)}
            />
          ))}
        </View>
        <TextField
          label="Or another time (24h)"
          placeholder="08:15"
          value={reminder}
          onChangeText={setReminder}
          keyboardType="numbers-and-punctuation"
          hint={
            reminderInvalid
              ? 'Use hours:minutes, like 08:15.'
              : anchor
                ? `You'll also get a nudge ${STACK_NUDGE_MINUTES} minutes after you check off ${anchor.name}.`
                : 'Only on the days above.'
          }
        />

        {isNew && slotFree ? (
          <>
            <SectionHeader title="When" />
            <View style={styles.chips}>
              <Chip
                label="Start today"
                tone="primary"
                selected={startNow}
                onPress={() => setStartNow(true)}
              />
              <Chip
                label="Add to the queue"
                selected={!startNow}
                onPress={() => setStartNow(false)}
              />
            </View>
          </>
        ) : null}

        {showStart ? (
          <>
            <SectionHeader title="Planned start" />
            <View style={styles.chips}>
              {startOptions.map((o) => (
                <Chip
                  key={o.label}
                  label={o.label}
                  selected={plannedStart === o.value}
                  onPress={() => setPlannedStart(o.value)}
                />
              ))}
            </View>
          </>
        ) : null}

        <Button
          label={isNew ? 'Add habit' : 'Save'}
          size="lg"
          block
          disabled={!canSave}
          onPress={save}
        />
        {habit ? <Button label="Delete habit" variant="ghost" onPress={confirmDelete} /> : null}
      </ScrollView>
    </>
  );
}

/** Editable list of one-off setup steps (environment / friction). */
function StepListEditor({
  steps,
  onChange,
  placeholder,
}: {
  steps: EnvironmentStep[];
  onChange: (steps: EnvironmentStep[]) => void;
  placeholder: string;
}) {
  return (
    <>
      {steps.map((step, i) => (
        <View key={i} style={styles.step}>
          <TextField
            label={`Step ${i + 1}`}
            placeholder={placeholder}
            value={step.text}
            onChangeText={(text) => onChange(steps.map((s, j) => (j === i ? { ...s, text } : s)))}
          />
          <View style={styles.stepActions}>
            <Button
              label="Remove"
              variant="ghost"
              onPress={() => onChange(steps.filter((_, j) => j !== i))}
            />
          </View>
        </View>
      ))}
      <Button
        label="Add a step"
        variant="secondary"
        onPress={() => onChange([...steps, { text: '', done: false }])}
      />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md },
  grow: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  content: { padding: space.lg, gap: space.md, paddingBottom: space.xxl * 2 },
  step: { gap: space.xs },
  stepActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
