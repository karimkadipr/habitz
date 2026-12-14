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
import { formatDate, useT } from '@/i18n';
import { fromDateKey } from '@/lib/date';
import { scheduleStackNudges } from '@/lib/notifications';
import { showSheet } from '@/store/overlay';
import { openSuggestion, presentOnce } from '@/store/sheets';
import { useKeystone } from '@/store/useKeystone';
import { space } from '@/theme';

export default function TodayScreen() {
  const { habits, logs, today, evaluation, lastReviewOn } = useKeystone();
  const t = useT();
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
      label: t.today.restDay,
      description: t.today.restDayDescription,
      leading: <SheetIcon ios="moon.zzz.fill" android="bedtime" />,
      selected: logged?.value === 'skipped',
      onPress: () => write(h, 'skipped'),
    };
    const history = {
      label: t.today.history,
      description: t.today.historyDescription,
      leading: <SheetIcon ios="calendar" android="calendar_month" />,
      onPress: () => router.push({ pathname: '/habit/[id]', params: { id: h.id } }),
    };
    showSheet({
      layout: 'list',
      overline: t.today.sheetOverline,
      title: h.name,
      leading: <HabitIcon icon={h.icon} color={h.color} size={44} />,
      actions: isBreak
        ? [
            {
              label: t.today.iSlipped,
              description: t.today.iSlippedDescription,
              leading: <SheetIcon ios="arrow.uturn.backward" android="undo" />,
              selected: logged?.value === 'missed' && !logged.auto,
              onPress: () => router.push({ pathname: '/slip', params: { habitId: h.id } }),
            },
            rest,
            history,
          ]
        : [
            {
              label: t.today.didSmallVersion,
              description: h.smallVersion
                ? t.today.smallVersionStillCounts(h.smallVersion)
                : t.today.smallVersionDescription,
              leading: <SheetIcon ios="circle.lefthalf.filled" android="contrast" />,
              selected: logged?.value === 'mini',
              onPress: () => write(h, 'mini'),
            },
            {
              label: t.today.notDoneToday,
              description: t.today.notDoneDescription,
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
          nextIds.has(h.id)
            ? t.today.upNextAfter(activeAnchor(h, habits)?.name ?? '')
            : cueLine(h, habits)
        }
        onToggle={() => write(h, nextOnTap(state))}
        onMore={() => more(h)}
        onPress={() => router.push({ pathname: '/habit/[id]', params: { id: h.id } })}
      />
    );
  };

  const dateLine = formatDate(fromDateKey(today), t.today.dateLine);

  if (scheduled.length + rest.length === 0) {
    return (
      <Screen title={t.today.title} eyebrow={dateLine}>
        <EmptyState
          title={t.today.emptyTitle}
          message={t.today.emptyMessage}
          actionLabel={t.today.emptyAction}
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
      title={t.today.title}
      eyebrow={dateLine}
      right={
        total > 0 ? (
          <Text variant="label" color="inkMuted" style={styles.progress}>
            {t.today.doneOf(done, total)}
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
              {t.today.allDone}
            </Text>
          ) : null}
          {waiting?.kind === 'waitingForStart' ? (
            <Text variant="label" color="inkMuted" style={styles.allDone}>
              {t.today.nextUpStarting(
                byId(waiting.habitId)?.name ?? '',
                formatDate(fromDateKey(waiting.startsOn), t.today.dateLine),
              )}
            </Text>
          ) : null}
        </Section>
      ) : null}

      {rest.length > 0 ? (
        <Section title={t.today.notScheduled} gap={space.sm + 2}>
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
