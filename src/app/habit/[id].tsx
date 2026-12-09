import { format } from 'date-fns';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { HabitHeatmap } from '@/components/habit/HabitHeatmap';
import { HabitIcon, useHabitTint } from '@/components/habit/HabitIcon';
import { intentionSteps } from '@/components/habit/intention';
import { IntentionStepper } from '@/components/habit/IntentionStepper';
import { Button, Card, Chip, ConsistencyRing, SectionHeader, Text } from '@/components/ui';
import { Dot } from '@/components/ui/DotStrip';
import { clearLog, setEnvironment, setLog } from '@/db/repo';
import { costKept, slipNeeds } from '@/engine/breaking';
import { healthGoalLabel, HEALTH_METRICS } from '@/engine/health';
import { rules } from '@/engine/config';
import { dayMarks, votes } from '@/engine/rules';
import type { DayMark, LogValue } from '@/engine/types';
import { addDaysKey, fromDateKey, lastNDays } from '@/lib/date';
import { healthSource } from '@/lib/health';
import { useHealthTotals } from '@/lib/healthSync';
import { useKeystone } from '@/store/useKeystone';
import { space, useColors } from '@/theme';

const MARK_LABEL: Record<DayMark, string> = {
  done: 'Done',
  mini: 'Small version',
  missed: 'Missed',
  rest: 'Rest',
  future: 'Not logged yet',
};

const BREAK_MARK_LABEL: Record<DayMark, string> = {
  ...MARK_LABEL,
  done: 'Stayed clear',
  missed: 'Slipped',
};

const STATE_LABEL = {
  active: 'Active',
  queued: 'In the queue',
  paused: 'Paused',
  archived: 'Archived',
};

const formatAmount = (n: number) =>
  Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const { habits, logs, today, evaluation, loaded } = useKeystone();
  const [openDay, setOpenDay] = useState<string | null>(null);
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
  const markLabel = isBreak ? BREAK_MARK_LABEL : MARK_LABEL;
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

  // Recent days that can be edited: last 14, not before activation. Newest first.
  const marks14 = dayMarks(habit, logs, today, 14);
  const recent = lastNDays(today, 14)
    .map((date, i) => ({ date, mark: marks14[i] }))
    .filter(({ date }) => !habit.activatedAt || date >= habit.activatedAt)
    .reverse();
  const dayLabel = (d: string) =>
    d === today
      ? 'Today'
      : d === addDaysKey(today, -1)
        ? 'Yesterday'
        : format(fromDateKey(d), 'EEE, MMM d');

  const write = (date: string, value: LogValue | null) => {
    if (value === null) clearLog(habit.id, date);
    else setLog(habit.id, date, value);
    setOpenDay(null);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Button
              label="Edit"
              variant="ghost"
              onPress={() => router.push({ pathname: '/habit/edit', params: { id: habit.id } })}
            />
          ),
        }}
      />
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <HabitIcon icon={habit.icon} color={habit.color} size={48} />
            <Chip
              label={`#${habit.priority} · ${STATE_LABEL[habit.state]}`}
              tone={habit.state === 'active' ? 'primary' : 'neutral'}
            />
          </View>
          <Text variant="display">{habit.name}</Text>
          {habit.why ? (
            <Text variant="statement" color="inkMuted">
              {habit.why}
            </Text>
          ) : null}
        </View>

        <Card>
          <View style={styles.ringRow}>
            <ConsistencyRing
              value={status ? status.consistency : null}
              caption={`last ${rules.consistencyWindowDays}`}
              accent={tint.fg}
            />
            <View style={styles.stats}>
              <Text variant="label" color="inkMuted">
                {habit.activatedAt && habit.state === 'active'
                  ? `Active since ${format(fromDateKey(habit.activatedAt), 'MMM d')}`
                  : STATE_LABEL[habit.state]}
              </Text>
              <Text variant="title">
                {habit.identity
                  ? `${voteCount} ${voteCount === 1 ? 'vote' : 'votes'} for ${habit.identity}`
                  : isBreak
                    ? `${voteCount} ${voteCount === 1 ? 'day' : 'days'} clear`
                    : `${voteCount} ${voteCount === 1 ? 'time' : 'times'} shown up`}
              </Text>
              <Text variant="label" color="inkMuted">
                {status?.stable
                  ? 'Steady.'
                  : status?.atRisk
                    ? 'Worth bringing back.'
                    : 'Building up.'}
              </Text>
            </View>
          </View>
        </Card>

        {steps ? (
          <>
            <SectionHeader title="The plan" />
            <Card>
              <IntentionStepper steps={steps} />
            </Card>
          </>
        ) : null}

        {cost ? (
          <Card tone="inset">
            <Text variant="overline" color="inkMuted">
              Last 30 days
            </Text>
            <Text variant="statement">
              {formatAmount(cost.amount)} {cost.unit} kept
            </Text>
            <Text color="inkMuted">
              {cost.clearDays} {cost.clearDays === 1 ? 'day' : 'days'} clear, at{' '}
              {formatAmount(habit.costAmount ?? 0)} {cost.unit} a slip.
            </Text>
          </Card>
        ) : null}

        {isBreak && (habit.need || needs.length > 0) ? (
          <>
            <SectionHeader title="The need behind it" />
            <Card>
              {habit.need ? <Text variant="statement">{habit.need}</Text> : null}
              {needs.length > 0 ? (
                <>
                  <Text variant="label" color="inkMuted">
                    What you noted when you slipped
                  </Text>
                  <View style={styles.chips}>
                    {needs.map((n) => (
                      <Chip key={n.need} label={`${n.need} · ${n.count}`} tone="focus" />
                    ))}
                  </View>
                </>
              ) : null}
            </Card>
          </>
        ) : null}

        {environment.length > 0 ? (
          <>
            <SectionHeader
              title={isBreak ? 'Make it harder' : 'Make it easy'}
              count={`${environment.filter((e) => e.done).length}/${environment.length}`}
            />
            <Card padded={false}>
              {environment.map((e, i) => (
                <Pressable
                  key={i}
                  onPress={() => toggleStep(i)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: e.done }}
                  style={[
                    styles.dayRow,
                    styles.day,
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
                    {e.done ? 'Set up' : 'To do'}
                  </Text>
                </Pressable>
              ))}
            </Card>
          </>
        ) : null}

        {habit.bundle ? (
          <Card tone="inset">
            <Text variant="overline" color="inkMuted">
              Paired with
            </Text>
            <Text>{habit.bundle}</Text>
          </Card>
        ) : null}

        {!isBreak && habit.healthMetric && habit.healthGoal ? (
          <Card tone="inset">
            <Text variant="overline" color="inkMuted">
              Checks off by itself
            </Text>
            <Text>
              At {healthGoalLabel(habit.healthMetric, habit.healthGoal)}
              {healthSource.name ? `, from ${healthSource.name}` : ''}.
            </Text>
            {healthTotal !== undefined ? (
              <Text variant="label" color="inkMuted">
                {habit.healthMetric === 'sleepHours' ? 'Last night: ' : 'Today so far: '}
                {formatHealth(healthTotal, habit.healthMetric === 'sleepHours')}{' '}
                {HEALTH_METRICS[habit.healthMetric].unit}
              </Text>
            ) : (
              <Text variant="label" color="inkMuted">
                No data read yet today. Check that Keystone may read it.
              </Text>
            )}
          </Card>
        ) : null}

        <SectionHeader title="Last 12 weeks" />
        <Card>
          <HabitHeatmap habit={habit} logs={logs} today={today} accent={tint.fg} />
        </Card>

        {recent.length > 0 ? (
          <>
            <SectionHeader title="Recent days" />
            <Text variant="label" color="inkMuted">
              Tap a day to correct it.
            </Text>
            <Card padded={false}>
              {recent.map(({ date: d, mark }, i) => {
                const open = openDay === d;
                return (
                  <View
                    key={d}
                    style={[
                      styles.day,
                      i > 0 && {
                        borderTopColor: colors.border,
                        borderTopWidth: StyleSheet.hairlineWidth,
                      },
                    ]}
                  >
                    <Pressable
                      onPress={() => setOpenDay(open ? null : d)}
                      accessibilityRole="button"
                      accessibilityLabel={`${dayLabel(d)}: ${markLabel[mark]}`}
                      style={styles.dayRow}
                    >
                      <Dot mark={mark} size={12} colors={colors} accent={tint.fg} />
                      <Text style={styles.dayName}>{dayLabel(d)}</Text>
                      <Text variant="label" color="inkMuted">
                        {markLabel[mark]}
                      </Text>
                    </Pressable>
                    {open ? (
                      <View style={styles.chips}>
                        <Chip
                          label={isBreak ? 'Stayed clear' : 'Done'}
                          tone="primary"
                          onPress={() => write(d, 'done')}
                        />
                        {isBreak ? (
                          <Chip label="Slipped" onPress={() => write(d, 'missed')} />
                        ) : (
                          <Chip
                            label="Small version"
                            tone="primary"
                            onPress={() => write(d, 'mini')}
                          />
                        )}
                        <Chip label="Rest day" onPress={() => write(d, 'skipped')} />
                        <Chip label="Clear" onPress={() => write(d, null)} />
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </Card>
          </>
        ) : null}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.md, paddingBottom: space.xxl * 2 },
  header: { gap: space.sm },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  ringRow: { flexDirection: 'row', alignItems: 'center', gap: space.xl },
  stats: { flex: 1, gap: space.xs },
  day: { paddingHorizontal: space.lg },
  dayRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48 },
  dayName: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingBottom: space.md },
});

function formatHealth(v: number, decimals: boolean): string {
  return decimals ? v.toFixed(1) : Math.floor(v).toLocaleString('en-US');
}
