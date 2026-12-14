import { nextMonday } from 'date-fns';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { HabitIcon } from '@/components/habit/HabitIcon';
import { SheetHeader } from '@/components/sheet/OverlayHost';
import { Sheet } from '@/components/sheet/Sheet';
import { IntentionStepper } from '@/components/habit/IntentionStepper';
import { ColorPicker, IconPicker } from '@/components/habit/LookPicker';
import {
  Button,
  Card,
  Chip,
  DayPicker,
  IconButton,
  ListGroup,
  ListRow,
  Section,
  Segmented,
  Switch,
  SymbolIcon,
  Text,
  TextField,
} from '@/components/ui';
import type { HabitWithMeta } from '@/db/mappers';
import { HEALTH_METRIC_KEYS, HEALTH_METRICS, validGoal } from '@/engine/health';
import type { EnvironmentStep, HabitKind, HealthMetric } from '@/engine/types';
import { createHabit, deleteHabit, updateHabit } from '@/db/repo';
import { anchorOptions } from '@/engine/stacking';
import { formatDate, type Messages, useT } from '@/i18n';
import { addDaysKey, fromDateKey, toDateKey } from '@/lib/date';
import { healthSource } from '@/lib/health';
import { DEFAULT_HABIT_ICON, type HabitIcon as HabitIconKey } from '@/lib/habitIcons';
import { ensureNotificationPermission } from '@/lib/notifications';
import { formatTime, parseTime, REMINDER_PRESETS, STACK_NUDGE_MINUTES } from '@/lib/reminderPlan';
import { confirm, showSheet } from '@/store/overlay';
import { useKeystone } from '@/store/useKeystone';
import { type HabitColor, nextFreeColor, radius, space, useColors } from '@/theme';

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
  const t = useT().editor;
  const [name, setName] = useState(habit?.name ?? '');
  const [why, setWhy] = useState(habit?.why ?? '');
  const [autoDone, setAutoDone] = useState(habit?.autoDone ?? false);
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
  const [smallVersion, setSmallVersion] = useState(habit?.smallVersion ?? '');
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
  const [more, setMore] = useState(false);
  const [lookOpen, setLookOpen] = useState(false);
  const [lookMounted, setLookMounted] = useState(false);
  const openLook = () => {
    setLookMounted(true);
    setLookOpen(true);
  };

  const isNew = !habit;
  const showStart = isNew ? !startNow : habit.state === 'queued';
  const [reminder, setReminder] = useState(
    habit ? (habit.reminderTime ?? '') : (defaultReminder ?? ''),
  );
  const [customTime, setCustomTime] = useState(
    reminder.trim() !== '' && !REMINDER_PRESETS.includes(reminder),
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
  const detailCount = (
    isBreak
      ? [
          why,
          need,
          costAmount !== null,
          environment.length > 0,
          autoDone,
          showStart && plannedStart,
        ]
      : [
          why,
          anchor || cue,
          reward,
          environment.length > 0,
          bundle,
          healthMetric,
          autoDone,
          plannedStart,
        ]
  ).filter((v) => (typeof v === 'string' ? v.trim() !== '' : !!v)).length;

  const startOptions: { label: string; value: string | null }[] = [
    { label: t.startWhenFree, value: null },
    { label: t.startNextMonday, value: toDateKey(nextMonday(fromDateKey(today))) },
    { label: t.startInTwoWeeks, value: addDaysKey(today, 14) },
  ];
  if (plannedStart && !startOptions.some((o) => o.value === plannedStart)) {
    startOptions.push({
      label: formatDate(fromDateKey(plannedStart), t.plannedDatePattern),
      value: plannedStart,
    });
  }

  const save = () => {
    if (!canSave) return;
    const input = {
      name,
      icon,
      color,
      kind,
      why,
      autoDone,
      environment,
      // Stacking and bundling are for habits you build.
      anchorId: !isBreak && anchor ? anchor.id : null,
      cue: isBreak ? null : cue,
      reward: isBreak ? null : reward,
      bundle: isBreak ? null : bundle,
      smallVersion: isBreak ? null : smallVersion,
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
    const source = healthSource.name;
    if (linked && source) {
      healthSource.requestAccess([healthMetric]).then((ok) => {
        if (!ok) {
          showSheet({
            title: t.healthOffTitle(source),
            message: t.healthOffMessage(t.healthMetric[healthMetric].toLowerCase(), source),
            actions: [
              { label: t.openSettings, onPress: () => Linking.openSettings() },
              { label: t.notNow, tone: 'ghost' },
            ],
          });
        }
      });
    }
    // Reminders and stack nudges both need permission; ask the first time either is set.
    if (parsedReminder || (anchor && !isBreak)) {
      ensureNotificationPermission().then((granted) => {
        if (!granted) {
          showSheet({
            title: t.remindersOffTitle,
            message: t.remindersOffMessage,
            actions: [
              { label: t.openSettings, onPress: () => Linking.openSettings() },
              { label: t.notNow, tone: 'ghost' },
            ],
          });
        }
      });
    }
  };

  const confirmDelete = () => {
    if (!habit) return;
    confirm({
      title: t.deleteTitle(habit.name),
      message: t.deleteMessage,
      confirmLabel: t.deleteHabit,
      destructive: true,
      onConfirm: () => {
        deleteHabit(habit.id);
        router.back();
      },
    });
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Stack.Screen options={{ title: isNew ? t.titleNew : t.titleEdit }} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {isNew ? (
          <Segmented
            accessibilityLabel={t.kindA11y}
            options={[
              { value: 'build', label: t.kindBuild },
              { value: 'break', label: t.kindBreak },
            ]}
            value={kind}
            onChange={setKind}
          />
        ) : null}

        <View style={styles.nameRow}>
          <Pressable
            onPress={openLook}
            accessibilityRole="button"
            accessibilityLabel={t.changeLook}
            hitSlop={4}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <HabitIcon icon={icon} color={color} size={50} />
            <View
              style={[
                styles.badge,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <SymbolIcon
                name={{ ios: 'pencil', android: 'edit' }}
                size={12}
                color={colors.inkMuted}
              />
            </View>
          </Pressable>
          <View style={styles.grow}>
            <TextField
              label={isBreak ? t.nameBreak : t.nameBuild}
              placeholder={isBreak ? t.namePlaceholderBreak : t.namePlaceholderBuild}
              value={name}
              onChangeText={setName}
              autoFocus={isNew}
              returnKeyType="done"
            />
          </View>
        </View>

        {isBreak ? null : (
          <TextField
            label={t.smallLabel}
            hint={t.smallHint}
            placeholder={t.smallPlaceholder}
            value={smallVersion}
            onChangeText={setSmallVersion}
            returnKeyType="done"
          />
        )}

        <Section title={t.days}>
          <DayPicker value={days} onChange={setDays} />
        </Section>

        <Section
          title={t.reminder}
          hint={anchor ? t.stackNudge(STACK_NUDGE_MINUTES, anchor.name) : undefined}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.bleed}
            contentContainerStyle={styles.chipScroll}
          >
            <Chip
              label={t.off}
              tone="primary"
              selected={!customTime && reminder.trim() === ''}
              onPress={() => {
                setCustomTime(false);
                setReminder('');
              }}
            />
            {REMINDER_PRESETS.map((time) => (
              <Chip
                key={time}
                label={time}
                tone="primary"
                selected={!customTime && reminder === time}
                onPress={() => {
                  setCustomTime(false);
                  setReminder(time);
                }}
              />
            ))}
            <Chip
              label={t.other}
              tone="primary"
              selected={customTime}
              onPress={() => setCustomTime(true)}
            />
          </ScrollView>
          {customTime ? (
            <TextField
              accessibilityLabel={t.reminderTimeA11y}
              placeholder="08:15"
              value={reminder}
              onChangeText={setReminder}
              keyboardType="numbers-and-punctuation"
              autoFocus
              hint={reminderInvalid ? t.reminderInvalid : t.reminderHint}
            />
          ) : null}
        </Section>

        {isNew && slotFree ? (
          <Section title={t.start}>
            <Segmented
              accessibilityLabel={t.startA11y}
              options={[
                { value: 'now', label: t.startToday },
                { value: 'queue', label: t.startLater },
              ]}
              value={startNow ? 'now' : 'queue'}
              onChange={(v) => setStartNow(v === 'now')}
            />
          </Section>
        ) : null}

        <Pressable
          onPress={() => setMore((m) => !m)}
          accessibilityRole="button"
          accessibilityState={{ expanded: more }}
          style={({ pressed }) => [
            styles.more,
            {
              borderColor: colors.border,
              backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
            },
          ]}
        >
          <View style={styles.grow}>
            <Text variant="title">{t.moreOptions}</Text>
            <Text variant="label" color="inkMuted">
              {detailCount > 0
                ? t.detailsAdded(detailCount)
                : isBreak
                  ? t.moreSummaryBreak
                  : t.moreSummaryBuild}
            </Text>
          </View>
          <SymbolIcon
            name={
              more
                ? { ios: 'chevron.up', android: 'keyboard_arrow_up' }
                : { ios: 'chevron.down', android: 'keyboard_arrow_down' }
            }
            size={20}
            color={colors.inkMuted}
          />
        </Pressable>

        {more ? (
          <>
            {showStart ? (
              <Section title={t.plannedStart}>
                <View style={styles.chips}>
                  {startOptions.map((o) => (
                    <Chip
                      key={o.label}
                      label={o.label}
                      tone="primary"
                      selected={plannedStart === o.value}
                      onPress={() => setPlannedStart(o.value)}
                    />
                  ))}
                </View>
              </Section>
            ) : null}

            <Section title={t.why}>
              <TextField
                accessibilityLabel={t.why}
                placeholder={isBreak ? t.whyPlaceholderBreak : t.whyPlaceholderBuild}
                value={why}
                onChangeText={setWhy}
                serif
                multiline
              />
            </Section>

            {isBreak ? (
              <>
                <Section title={t.need} hint={t.needHint}>
                  <TextField
                    placeholder={t.needPlaceholder}
                    accessibilityLabel={t.needA11y}
                    value={need}
                    onChangeText={setNeed}
                    multiline
                  />
                </Section>

                <Section title={t.harder} hint={t.harderHint}>
                  <StepListEditor
                    steps={environment}
                    onChange={setEnvironment}
                    placeholder={t.harderPlaceholder}
                  />
                </Section>

                <Section title={t.cost} hint={t.costHint}>
                  <View style={styles.row}>
                    <View style={styles.grow}>
                      <TextField
                        label={t.amount}
                        placeholder="6"
                        value={cost}
                        onChangeText={setCost}
                        keyboardType="decimal-pad"
                        hint={costInvalid ? t.amountInvalid : undefined}
                      />
                    </View>
                    <View style={styles.grow}>
                      <TextField
                        label={t.unit}
                        placeholder={t.unitPlaceholder}
                        value={costUnit}
                        onChangeText={setCostUnit}
                      />
                    </View>
                  </View>
                </Section>
              </>
            ) : (
              <>
                <Section title={t.cueReward} hint={t.cueRewardHint}>
                  {anchors.length > 0 ? (
                    <View style={styles.field}>
                      <Text variant="label" color="inkMuted">
                        {t.afterAnother}
                      </Text>
                      <View style={styles.chips}>
                        <Chip
                          label={t.none}
                          tone="primary"
                          selected={!anchor}
                          onPress={() => setAnchorId(null)}
                        />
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
                    </View>
                  ) : null}
                  {anchor ? null : (
                    <TextField
                      label={anchors.length > 0 ? t.orAfter : t.after}
                      placeholder={t.cuePlaceholder}
                      value={cue}
                      onChangeText={setCue}
                    />
                  )}
                  <TextField
                    label={t.reward}
                    placeholder={t.rewardPlaceholder}
                    value={reward}
                    onChangeText={setReward}
                  />
                  {(after || reward.trim()) && action ? (
                    <Card tone="inset">
                      <IntentionStepper
                        steps={{ after, action, then: reward.trim() || null, stacked: !!anchor }}
                      />
                    </Card>
                  ) : null}
                </Section>

                <Section title={t.easy} hint={t.easyHint}>
                  <StepListEditor
                    steps={environment}
                    onChange={setEnvironment}
                    placeholder={t.easyPlaceholder}
                  />
                  <TextField
                    label={t.bundle}
                    placeholder={t.bundlePlaceholder}
                    value={bundle}
                    onChangeText={setBundle}
                  />
                </Section>

                {Platform.OS !== 'web' ? (
                  <Section title={t.autoCheck} hint={t.autoCheckHint}>
                    <View style={styles.chips}>
                      <Chip
                        label={t.off}
                        tone="primary"
                        selected={!healthMetric}
                        onPress={() => setHealthMetric(null)}
                      />
                      {HEALTH_METRIC_KEYS.map((m) => (
                        <Chip
                          key={m}
                          label={t.healthMetric[m]}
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
                        label={t.goal(t.healthUnit[healthMetric])}
                        value={healthGoal}
                        onChangeText={setHealthGoal}
                        keyboardType="decimal-pad"
                        hint={goalHint(t, healthMetric, goalNumber, healthInvalid)}
                      />
                    ) : null}
                  </Section>
                ) : null}
              </>
            )}

            <ListGroup>
              <ListRow
                title={isBreak ? t.clearByDefault : t.doneByDefault}
                subtitle={isBreak ? t.clearByDefaultHint : t.doneByDefaultHint}
                trailing={
                  <Switch
                    value={autoDone}
                    onChange={setAutoDone}
                    accessibilityLabel={isBreak ? t.clearByDefault : t.doneByDefault}
                  />
                }
              />
            </ListGroup>
          </>
        ) : null}

        <View style={styles.actions}>
          <Button
            label={isNew ? t.add : t.save}
            size="lg"
            block
            disabled={!canSave}
            onPress={save}
          />
          {habit ? (
            <Button label={t.deleteHabit} variant="dangerText" block onPress={confirmDelete} />
          ) : null}
        </View>
      </ScrollView>

      {lookMounted ? (
        <Sheet
          open={lookOpen}
          onRequestClose={() => setLookOpen(false)}
          onClosed={() => setLookMounted(false)}
          accessibilityLabel={t.look}
        >
          <View style={styles.lookSheet}>
            <SheetHeader
              title={t.look}
              leading={<HabitIcon icon={icon} color={color} size={44} />}
            />
            <ColorPicker value={color} onChange={setColor} />
            <IconPicker value={icon} color={color} onChange={setIcon} />
            <Button label={t.done} size="lg" block onPress={() => setLookOpen(false)} />
          </View>
        </Sheet>
      ) : null}
    </View>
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
  const t = useT().editor;
  return (
    <>
      {steps.map((step, i) => (
        <View key={i} style={styles.step}>
          <View style={styles.grow}>
            <TextField
              accessibilityLabel={t.step(i + 1)}
              placeholder={placeholder}
              value={step.text}
              onChangeText={(text) => onChange(steps.map((s, j) => (j === i ? { ...s, text } : s)))}
            />
          </View>
          <IconButton
            icon={{ ios: 'xmark', android: 'close' }}
            tone="plain"
            accessibilityLabel={t.removeStep(i + 1)}
            onPress={() => onChange(steps.filter((_, j) => j !== i))}
          />
        </View>
      ))}
      <Button
        label={steps.length === 0 ? t.addStep : t.addAnotherStep}
        variant="secondary"
        block
        onPress={() => onChange([...steps, { text: '', done: false }])}
      />
    </>
  );
}

type EditorText = Messages['editor'];

/** The goal field's hint: the valid range when the goal is out of it, else what will count. */
function goalHint(t: EditorText, metric: HealthMetric, goal: number, invalid: boolean): string {
  const { min, max } = HEALTH_METRICS[metric];
  if (invalid) return t.goalRange(formatNumber(t, min), formatNumber(t, max));
  const label = t.healthGoal[metric](formatNumber(t, goal));
  return metric === 'sleepHours' ? t.goalHintSleep(label) : t.goalHintToday(label);
}

function formatNumber(t: EditorText, n: number): string {
  return n.toLocaleString(t.numberLocale);
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  row: { flexDirection: 'row', gap: space.md },
  grow: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  content: {
    paddingHorizontal: space.gutter,
    paddingTop: space.lg,
    paddingBottom: space.xxxl,
    gap: space.section,
  },
  field: { gap: space.sm },
  badge: {
    position: 'absolute',
    end: -4,
    bottom: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  lookSheet: { gap: space.xl },
  actions: { gap: space.xs },
  step: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  bleed: { marginHorizontal: -space.gutter },
  chipScroll: { gap: space.sm, paddingHorizontal: space.gutter },
});
