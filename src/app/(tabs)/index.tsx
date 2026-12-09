import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { Alert } from 'react-native';

import { FocusCard } from '@/components/habit/FocusCard';
import { HabitRow } from '@/components/habit/HabitRow';
import { cueLine } from '@/components/habit/intention';
import { ReviewBanner } from '@/components/habit/ReviewBanner';
import { SuggestionBanner } from '@/components/habit/SuggestionBanner';
import { checkState, nextOnTap, todayRows } from '@/components/habit/today';
import { EmptyState, Screen, SectionHeader, Text } from '@/components/ui';
import type { HabitWithMeta } from '@/db/mappers';
import { clearLog, setLog } from '@/db/repo';
import { dayMarks, suggestionKey } from '@/engine/rules';
import { reviewDue } from '@/engine/review';
import { activeAnchor, stackOrder, upNext } from '@/engine/stacking';
import type { LogValue } from '@/engine/types';
import { fromDateKey } from '@/lib/date';
import { scheduleStackNudges } from '@/lib/notifications';
import { openSuggestion, presentOnce } from '@/store/sheets';
import { useKeystone } from '@/store/useKeystone';

export default function TodayScreen() {
  const { habits, logs, today, evaluation, lastReviewOn } = useKeystone();
  const rows = todayRows(habits, logs, today);
  const { rest, done, total } = rows;
  // Stacked habits sit right under their anchor.
  const scheduled = stackOrder(rows.scheduled);
  const nextIds = new Set(upNext(habits, logs, today).map((h) => h.id));
  const todaysLog = (id: string) => logs.find((l) => l.habitId === id && l.date === today);
  const focus = habits.find((h) => h.id === evaluation.focusId);
  const byId = (id: string) => habits.find((h) => h.id === id);

  const actionable = evaluation.suggestions.filter((s) => s.kind !== 'waitingForStart');
  const waiting = evaluation.suggestions.find((s) => s.kind === 'waitingForStart');
  const top = actionable[0];

  // Offer the most important suggestion once a day, when Today is on screen.
  // presentOnce is idempotent, so re-running on every data change is harmless.
  // (React Compiler memoizes this callback; no manual useCallback.)
  useFocusEffect(() => {
    if (top) presentOnce(top, today);
  });

  const write = (h: HabitWithMeta, value: LogValue | null) => {
    if (value === null) clearLog(h.id, today);
    else setLog(h.id, today, value);
    if (value === 'done' || value === 'mini') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      // Habits stacked after this one are up next: nudge them in a few minutes.
      const after = [...logs, { habitId: h.id, date: today, value }];
      const stacked = upNext(habits, after, today).filter((s) => s.anchorId === h.id);
      if (stacked.length > 0) scheduleStackNudges(stacked, h.name);
    }
  };

  const more = (h: HabitWithMeta) =>
    h.kind === 'break'
      ? Alert.alert(h.name, undefined, [
          {
            text: 'I slipped',
            onPress: () => router.push({ pathname: '/slip', params: { habitId: h.id } }),
          },
          { text: 'Skip today (rest)', onPress: () => write(h, 'skipped') },
          { text: 'Cancel', style: 'cancel' },
        ])
      : Alert.alert(h.name, undefined, [
          { text: `Did a small version`, onPress: () => write(h, 'mini') },
          { text: 'Skip today (rest)', onPress: () => write(h, 'skipped') },
          { text: 'Cancel', style: 'cancel' },
        ]);

  const row = (h: HabitWithMeta, restDay = false) => {
    const state = checkState(todaysLog(h.id));
    return (
      <HabitRow
        key={h.id}
        habit={h}
        focus={evaluation.focusId === h.id}
        marks={dayMarks(h, logs, today, 7)}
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
      <Screen title="Today">
        <Text variant="overline" color="inkMuted">
          {dateLine}
        </Text>
        <EmptyState
          title="Nothing active yet"
          message="Add the habit that matters most. Pick an icon and a color, and start small."
          actionLabel="Add a habit"
          onAction={() => router.push('/habit/edit')}
        />
      </Screen>
    );
  }

  return (
    <Screen title="Today">
      <Text variant="overline" color="inkMuted">
        {dateLine}
        {total > 0 ? ` · ${done} of ${total} done` : ''}
      </Text>

      {focus ? <FocusCard habit={focus} onDoMini={() => write(focus, 'mini')} /> : null}

      {reviewDue(today, lastReviewOn) ? (
        <ReviewBanner onPress={() => router.push('/review')} />
      ) : null}

      {actionable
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
        })}

      {scheduled.map((h) => row(h))}

      {total > 0 && done === total ? (
        <Text variant="statement" color="inkMuted">
          That&apos;s everything for today.
        </Text>
      ) : null}

      {waiting?.kind === 'waitingForStart' ? (
        <Text variant="label" color="inkMuted">
          Next up: {byId(waiting.habitId)?.name}, starting{' '}
          {format(fromDateKey(waiting.startsOn), 'EEEE, MMM d')}.
        </Text>
      ) : null}

      {rest.length > 0 ? (
        <>
          <SectionHeader title="Not scheduled today" />
          {rest.map((h) => row(h, true))}
        </>
      ) : null}
    </Screen>
  );
}
