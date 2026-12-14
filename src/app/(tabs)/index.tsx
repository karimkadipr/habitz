import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { StyleSheet } from 'react-native';

import { FocusCard } from '@/components/habit/FocusCard';
import { HabitRow } from '@/components/habit/HabitRow';
import { cueLine } from '@/components/habit/intention';
import { HabitIcon } from '@/components/habit/HabitIcon';
import { ReviewBanner } from '@/components/habit/ReviewBanner';
import { SuggestionBanner } from '@/components/habit/SuggestionBanner';
import { checkState, nextOnTap, todayRows } from '@/components/habit/today';
import { SheetIcon } from '@/components/sheet/OverlayHost';
import { EmptyState, Screen, Section, Text } from '@/components/ui';
import type { HabitWithMeta } from '@/db/mappers';
import { clearLog, setLog } from '@/db/repo';
import { dayMarks, suggestionKey } from '@/engine/rules';
import { currentStreak } from '@/engine/streaks';
import { reviewDue } from '@/engine/review';
import { activeAnchor, stackOrder, upNext } from '@/engine/stacking';
import type { LogValue } from '@/engine/types';
import { fromDateKey } from '@/lib/date';
import { scheduleStackNudges } from '@/lib/notifications';
import { showSheet } from '@/store/overlay';
import { openSuggestion, presentOnce } from '@/store/sheets';
import { useKeystone } from '@/store/useKeystone';
import { space } from '@/theme';

export default function TodayScreen() {
  const { habits, logs, today, evaluation, lastReviewOn } = useKeystone();
  const rows = todayRows(habits, logs, today);
  const { rest, done, total } = rows;
  // Stacked habits sit right under their anchor.
  const scheduled = stackOrder(rows.scheduled);
  const nextIds = new Set(upNext(habits, logs, today).map((h) => h.id));
  const todaysLog = (id: string) => logs.find((l) => l.habitId === id && l.date === today);
  const byId = (id: string) => habits.find((h) => h.id === id);
  // Marked not done today (a missed time window): no "bring it back today" until tomorrow.
  const closedToday = (id: string) => {
    const log = todaysLog(id);
    return byId(id)?.kind === 'build' && log?.value === 'missed' && !log.auto;
  };
  const focus =
    evaluation.focusId && !closedToday(evaluation.focusId) ? byId(evaluation.focusId) : undefined;

  const actionable = evaluation.suggestions.filter(
    (s) => s.kind !== 'waitingForStart' && !(s.kind === 'recover' && closedToday(s.habitId)),
  );
  const waiting = evaluation.suggestions.find((s) => s.kind === 'waitingForStart');
  const top = actionable[0];

  // Offer the most important suggestion once a day, when Today is on screen.
  // presentOnce is idempotent, so re-running on every data change is harmless.
  // (React Compiler memoizes this callback; no manual useCallback.)
  useFocusEffect(() => {
    if (top) presentOnce(top, today);
  });

  const write = (h: HabitWithMeta, value: LogValue | null) => {
    // Done by default: clearing would only bring the automatic done back, so un-checking means not done.
    if (value === null && h.autoDone) setLog(h.id, today, 'missed');
    else if (value === null) clearLog(h.id, today);
    else setLog(h.id, today, value);
    if (value === 'done' || value === 'mini') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      // Habits stacked after this one are up next: nudge them in a few minutes.
      const after = [...logs, { habitId: h.id, date: today, value }];
      const stacked = upNext(habits, after, today).filter((s) => s.anchorId === h.id);
      if (stacked.length > 0) scheduleStackNudges(stacked, h.name);
    }
  };

  const more = (h: HabitWithMeta) => {
    const logged = todaysLog(h.id);
    const isBreak = h.kind === 'break';
    const rest = {
      label: 'Rest day',
      description: "Today won't count for or against you.",
      leading: <SheetIcon ios="moon.zzz.fill" android="bedtime" />,
      selected: logged?.value === 'skipped',
      onPress: () => write(h, 'skipped'),
    };
    const history = {
      label: 'History and past days',
      description: 'See your streak and change earlier days.',
      leading: <SheetIcon ios="calendar" android="calendar_month" />,
      onPress: () => router.push({ pathname: '/habit/[id]', params: { id: h.id } }),
    };
    showSheet({
      layout: 'list',
      overline: 'Today',
      title: h.name,
      leading: <HabitIcon icon={h.icon} color={h.color} size={44} />,
      actions: isBreak
        ? [
            {
              label: 'I slipped',
              description: 'Note what you were needing.',
              leading: <SheetIcon ios="arrow.uturn.backward" android="undo" />,
              selected: logged?.value === 'missed' && !logged.auto,
              onPress: () => router.push({ pathname: '/slip', params: { habitId: h.id } }),
            },
            rest,
            history,
          ]
        : [
            {
              label: 'Did a small version',
              description: 'Still counts, and keeps the streak going.',
              leading: <SheetIcon ios="circle.lefthalf.filled" android="contrast" />,
              selected: logged?.value === 'mini',
              onPress: () => write(h, 'mini'),
            },
            {
              label: 'Not done today',
              description: "Missed its window. Tomorrow's a fresh start.",
              leading: <SheetIcon ios="xmark.circle" android="cancel" />,
              selected: logged?.value === 'missed' && !logged.auto,
              onPress: () => write(h, 'missed'),
            },
            rest,
            history,
          ],
    });
  };

  const row = (h: HabitWithMeta, restDay = false) => {
    const state = checkState(todaysLog(h.id));
    return (
      <HabitRow
        key={h.id}
        habit={h}
        focus={focus?.id === h.id}
        marks={dayMarks(h, logs, today, 7)}
        streak={currentStreak(h, logs, today)}
        state={state}
        restDay={restDay}
        upNext={nextIds.has(h.id)}
        note={todaysLog(h.id)?.note}
        cue={
          nextIds.has(h.id) ? `Up next, after ${activeAnchor(h, habits)?.name}` : cueLine(h, habits)
        }
        onToggle={() => write(h, nextOnTap(state))}
        onMore={() => more(h)}
        onPress={() => router.push({ pathname: '/habit/[id]', params: { id: h.id } })}
      />
    );
  };

  const dateLine = format(fromDateKey(today), 'EEEE, MMM d');

  if (scheduled.length + rest.length === 0) {
    return (
      <Screen title="Today" eyebrow={dateLine}>
        <EmptyState
          title="Nothing active yet"
          message="Add the habit that matters most. Pick an icon and a color, and start small."
          actionLabel="Add a habit"
          onAction={() => router.push('/habit/edit')}
        />
      </Screen>
    );
  }

  const nudges = [
    focus ? <FocusCard key="focus" habit={focus} onDoMini={() => write(focus, 'mini')} /> : null,
    reviewDue(today, lastReviewOn) ? (
      <ReviewBanner key="review" onPress={() => router.push('/review')} />
    ) : null,
    ...actionable
      .filter((s) => s.kind !== 'recover')
      .map((s) => {
        const h = byId(s.habitId);
        return h ? (
          <SuggestionBanner
            key={suggestionKey(s)}
            suggestion={s}
            habit={h}
            onPress={() => openSuggestion(s)}
          />
        ) : null;
      }),
  ].filter(Boolean);

  return (
    <Screen
      title="Today"
      eyebrow={dateLine}
      right={
        total > 0 ? (
          <Text variant="label" color="inkMuted" style={styles.progress}>
            {done} of {total} done
          </Text>
        ) : null
      }
    >
      {nudges.length > 0 ? <Section>{nudges}</Section> : null}

      {scheduled.length > 0 ? (
        <Section gap={space.sm + 2}>
          {scheduled.map((h) => row(h))}
          {total > 0 && done === total ? (
            <Text variant="statement" color="inkMuted" style={styles.allDone}>
              That&apos;s everything for today.
            </Text>
          ) : null}
          {waiting?.kind === 'waitingForStart' ? (
            <Text variant="label" color="inkMuted" style={styles.allDone}>
              Next up: {byId(waiting.habitId)?.name}, starting{' '}
              {format(fromDateKey(waiting.startsOn), 'EEEE, MMM d')}.
            </Text>
          ) : null}
        </Section>
      ) : null}

      {rest.length > 0 ? (
        <Section title="Not scheduled today" gap={space.sm + 2}>
          {rest.map((h) => row(h, true))}
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: { paddingBottom: space.xs },
  allDone: { textAlign: 'center', paddingTop: space.lg },
});
