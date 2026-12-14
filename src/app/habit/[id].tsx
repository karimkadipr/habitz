import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { HabitHeatmap } from '@/components/habit/HabitHeatmap';
import { HabitIcon, useHabitTint } from '@/components/habit/HabitIcon';
import { intentionSteps } from '@/components/habit/intention';
import { IntentionStepper } from '@/components/habit/IntentionStepper';
import { Button, Card, Chip, ConsistencyRing, Section, Text } from '@/components/ui';
import { Dot } from '@/components/ui/DotStrip';
import { backdateActivation, clearLog, setEnvironment, setLog } from '@/db/repo';
import { costKept, slipNeeds } from '@/engine/breaking';
import { rules } from '@/engine/config';
import { dayMarks, isScheduled, votes } from '@/engine/rules';
import { bestStreak, currentStreak } from '@/engine/streaks';
import type { DayMark, HealthMetric, LogValue } from '@/engine/types';
import { formatDate, type Messages, useT } from '@/i18n';
import { addDaysKey, daysBetween, fromDateKey, lastNDays } from '@/lib/date';
import { healthSource } from '@/lib/health';
import { useHealthTotals } from '@/lib/healthSync';
import { showSheet } from '@/store/overlay';
import { useKeystone } from '@/store/useKeystone';
import { space, type as typeScale, useColors } from '@/theme';

const formatAmount = (n: number) =>
  Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const t = useT();
  const p = t.habitPage;
  const { habits, logs, today, evaluation, loaded } = useKeystone();
  const [shown, setShown] = useState(14);
  const healthTotals = useHealthTotals(today);
  const habit = habits.find((h) => h.id === id);
  const tint = useHabitTint(habit?.color ?? 'moss');

  // Deleted from the editor: nothing to show here any more.
  useEffect(() => {
    if (loaded && !habit && router.canGoBack()) router.back();
  }, [loaded, habit]);

  if (!habit) return null;

  const status = evaluation.statuses[habit.id];
  const voteCount = votes(habit.id, logs);
  const isBreak = habit.kind === 'break';
  const markLabel: Record<DayMark, string> = isBreak ? { ...p.mark, ...p.breakMark } : p.mark;
  const cost = isBreak ? costKept(habit, logs, today) : null;
  const healthTotal = habit.healthMetric ? healthTotals[habit.healthMetric] : undefined;
  const needs = isBreak ? slipNeeds(habit.id, logs) : [];
  const environment = habit.environment ?? [];
  const toggleStep = (i: number) =>
    setEnvironment(
      habit.id,
      environment.map((e, j) => (j === i ? { ...e, done: !e.done } : e)),
    );
  const steps = intentionSteps(habit, habits);

  const streak = currentStreak(habit, logs, today);
  const best = bestStreak(habit, logs, today);

  // Every past day can be edited, also before the habit was activated. Newest first.
  const marks = dayMarks(habit, logs, today, shown);
  const recent = lastNDays(today, shown)
    .map((date, i) => ({ date, mark: marks[i] }))
    .reverse();
  const own = new Map(logs.filter((l) => l.habitId === habit.id).map((l) => [l.date, l]));
  const dayText = (d: string, mark: DayMark) => {
    const log = own.get(d);
    if (log?.auto) return isBreak ? p.clearByDefault : p.doneByDefault;
    const notStarted = !habit.activatedAt || d < habit.activatedAt;
    if (!log && notStarted && isScheduled(habit, d)) return p.notLogged;
    return markLabel[mark];
  };
  const dayLabel = (d: string) =>
    d === today
      ? p.today
      : d === addDaysKey(today, -1)
        ? p.yesterday
        : formatDate(fromDateKey(d), p.dayPattern);

  const write = (date: string, value: LogValue | null) => {
    if (value === null) clearLog(habit.id, date);
    else {
      setLog(habit.id, date, value);
      if (habit.activatedAt && date < habit.activatedAt) backdateActivation(habit.id, date);
    }
  };

  /** Change one day, from the grid or the list. */
  const editDay = (d: string) => {
    const log = own.get(d);
    const current = log && !log.auto ? log.value : null;
    const dot = (mark: DayMark) => <Dot mark={mark} size={18} colors={colors} accent={tint.fg} />;
    const mark = dayMarks(habit, logs, today, daysBetween(d, today) + 1)[0];
    showSheet({
      layout: 'list',
      overline: habit.name,
      title: dayLabel(d),
      message: current ? undefined : dayText(d, mark),
      actions: [
        {
          label: isBreak ? p.sheet.stayedClear : p.sheet.done,
          leading: dot('done'),
          selected: current === 'done',
          onPress: () => write(d, 'done'),
        },
        ...(isBreak
          ? [
              {
                label: p.sheet.slipped,
                leading: dot('missed'),
                selected: current === 'missed',
                onPress: () => write(d, 'missed'),
              },
            ]
          : [
              {
                label: p.sheet.small,
                description: p.sheet.smallHint,
                leading: dot('mini'),
                selected: current === 'mini',
                onPress: () => write(d, 'mini'),
              },
              {
                label: p.sheet.notDone,
                leading: dot('missed'),
                selected: current === 'missed',
                onPress: () => write(d, 'missed'),
              },
            ]),
        {
          label: p.sheet.rest,
          description: p.sheet.restHint,
          leading: dot('rest'),
          selected: current === 'skipped',
          onPress: () => write(d, 'skipped'),
        },
        ...(log && !log.auto
          ? [
              {
                label: p.sheet.clear,
                description: habit.autoDone ? p.sheet.clearToDefault : p.sheet.clearToNothing,
                leading: dot('future'),
                onPress: () => write(d, null),
              },
            ]
          : []),
      ],
    });
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Button
              label={p.edit}
              variant="ghost"
              onPress={() => router.push({ pathname: '/habit/edit', params: { id: habit.id } })}
            />
          ),
        }}
      />
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <HabitIcon icon={habit.icon} color={habit.color} size={52} />
            <Chip
              label={p.badge(habit.priority, p.state[habit.state])}
              tone={habit.state === 'active' ? 'primary' : 'neutral'}
            />
          </View>
          <View style={styles.titleBlock}>
            <Text variant="display" accessibilityRole="header">
              {habit.name}
            </Text>
            {habit.why ? (
              <Text variant="statement" color="inkMuted">
                {habit.why}
              </Text>
            ) : null}
          </View>
        </View>

        <Card padded={false}>
          <View style={styles.ringRow}>
            <ConsistencyRing
              value={status ? status.consistency : null}
              size={104}
              caption={p.ringCaption(rules.consistencyWindowDays)}
              accent={tint.fg}
            />
            <View style={styles.status}>
              <Text variant="label" color="inkMuted">
                {habit.activatedAt && habit.state === 'active'
                  ? p.activeSince(formatDate(fromDateKey(habit.activatedAt), p.activeSincePattern))
                  : p.state[habit.state]}
              </Text>
              <Text variant="headline">
                {status?.stable ? p.steady : status?.atRisk ? p.atRisk : p.building}
              </Text>
            </View>
          </View>
          <View style={[styles.statStrip, { borderTopColor: colors.border }]}>
            <Stat value={streak} label={p.currentStreak} color={tint.fg} />
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <Stat value={best} label={p.bestStreak} />
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <Stat value={voteCount} label={isBreak ? p.daysClear : p.timesShownUp} />
          </View>
        </Card>

        {steps ? (
          <Section title={p.plan}>
            <Card>
              <IntentionStepper steps={steps} />
            </Card>
          </Section>
        ) : null}

        {cost ? (
          <Card tone="inset">
            <Text variant="overline" color="inkMuted">
              {p.last30}
            </Text>
            <Text variant="headline">{p.kept(formatAmount(cost.amount), cost.unit)}</Text>
            <Text color="inkMuted">
              {p.costLine(cost.clearDays, formatAmount(habit.costAmount ?? 0), cost.unit)}
            </Text>
          </Card>
        ) : null}

        {isBreak && (habit.need || needs.length > 0) ? (
          <Section title={p.need}>
            <Card>
              {habit.need ? <Text variant="statement">{habit.need}</Text> : null}
              {needs.length > 0 ? (
                <>
                  <Text variant="label" color="inkMuted">
                    {p.slipNotes}
                  </Text>
                  <View style={styles.chips}>
                    {needs.map((n) => (
                      <Chip key={n.need} label={`${n.need} · ${n.count}`} tone="focus" />
                    ))}
                  </View>
                </>
              ) : null}
            </Card>
          </Section>
        ) : null}

        {environment.length > 0 ? (
          <Section
            title={isBreak ? p.harder : p.easy}
            count={`${environment.filter((e) => e.done).length}/${environment.length}`}
          >
            <Card padded={false}>
              {environment.map((e, i) => (
                <Pressable
                  key={i}
                  onPress={() => toggleStep(i)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: e.done }}
                  style={({ pressed }) => [
                    styles.dayRow,
                    pressed && { backgroundColor: colors.surfaceAlt },
                    i > 0 && {
                      borderTopColor: colors.border,
                      borderTopWidth: StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <Dot
                    mark={e.done ? 'done' : 'future'}
                    size={14}
                    colors={colors}
                    accent={tint.fg}
                  />
                  <Text style={styles.dayName} color={e.done ? 'inkMuted' : 'ink'}>
                    {e.text}
                  </Text>
                  <Text variant="label" color="inkMuted">
                    {e.done ? p.stepSetUp : p.stepToDo}
                  </Text>
                </Pressable>
              ))}
            </Card>
          </Section>
        ) : null}

        {!isBreak && habit.smallVersion ? (
          <Card tone="inset">
            <Text variant="overline" color="inkMuted">
              {p.smallVersion}
            </Text>
            <Text>{habit.smallVersion}</Text>
          </Card>
        ) : null}

        {habit.bundle ? (
          <Card tone="inset">
            <Text variant="overline" color="inkMuted">
              {p.pairedWith}
            </Text>
            <Text>{habit.bundle}</Text>
          </Card>
        ) : null}

        {!isBreak && habit.healthMetric && habit.healthGoal ? (
          <Card tone="inset">
            <Text variant="overline" color="inkMuted">
              {p.autoCheck}
            </Text>
            <Text>
              {p.autoCheckAt(
                t.editor.healthGoal[habit.healthMetric](
                  habit.healthGoal.toLocaleString(t.editor.numberLocale),
                ),
                healthSource.name,
              )}
            </Text>
            <Text variant="label" color="inkMuted">
              {healthTotal !== undefined
                ? healthTotalLine(t, habit.healthMetric, healthTotal)
                : p.noHealthData}
            </Text>
          </Card>
        ) : null}

        <Section title={p.last12Weeks} hint={p.tapDay}>
          <Card>
            <HabitHeatmap
              habit={habit}
              logs={logs}
              today={today}
              accent={tint.fg}
              onPressDay={editDay}
            />
          </Card>
        </Section>

        {recent.length > 0 ? (
          <Section title={p.recentDays}>
            <Card padded={false}>
              {recent.map(({ date: d, mark }, i) => (
                <Pressable
                  key={d}
                  onPress={() => editDay(d)}
                  accessibilityRole="button"
                  accessibilityLabel={`${dayLabel(d)}: ${dayText(d, mark)}`}
                  accessibilityHint={p.changeDay}
                  style={({ pressed }) => [
                    styles.dayRow,
                    pressed && { backgroundColor: colors.surfaceAlt },
                    i > 0 && {
                      borderTopColor: colors.border,
                      borderTopWidth: StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <Dot mark={mark} size={12} colors={colors} accent={tint.fg} />
                  <Text style={styles.dayName}>{dayLabel(d)}</Text>
                  <Text variant="label" color="inkMuted">
                    {dayText(d, mark)}
                  </Text>
                </Pressable>
              ))}
            </Card>
            {shown < 84 ? (
              <Button
                label={p.showEarlier}
                variant="ghost"
                onPress={() => setShown((n) => Math.min(n + 14, 84))}
              />
            ) : null}
          </Section>
        ) : null}
      </ScrollView>
    </>
  );
}

function Stat({ value, label, color }: { value: number; label: string; color?: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
      <Text variant="headline" style={[typeScale.numeric, color ? { color } : null]}>
        {value}
      </Text>
      <Text variant="caption" color="inkMuted" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: space.gutter,
    paddingTop: space.sm,
    paddingBottom: space.xxxl,
    gap: space.section,
  },
  header: { gap: space.lg },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleBlock: { gap: space.sm },
  ringRow: { flexDirection: 'row', alignItems: 'center', gap: space.xl, padding: space.lg },
  status: { flex: 1, gap: space.xs },
  statStrip: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: space.md,
  },
  stat: { flex: 1, alignItems: 'center', gap: space.xxs },
  statDivider: { width: StyleSheet.hairlineWidth, marginVertical: space.xs },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 52,
    paddingHorizontal: space.lg,
  },
  dayName: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});

/** "Today so far: 4,210 steps", "Last night: 6.8 h". */
function healthTotalLine(t: Messages, metric: HealthMetric, total: number): string {
  const sleep = metric === 'sleepHours';
  const value = formatHealth(total, sleep, t.editor.numberLocale);
  const unit = t.editor.healthUnit[metric];
  return sleep ? t.habitPage.lastNight(value, unit) : t.habitPage.todaySoFar(value, unit);
}

function formatHealth(v: number, decimals: boolean, locale: string): string {
  return decimals ? v.toFixed(1) : Math.floor(v).toLocaleString(locale);
}
