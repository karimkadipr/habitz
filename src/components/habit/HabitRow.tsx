import { Pressable, StyleSheet, View } from 'react-native';

import { Chip, DotStrip, Text } from '@/components/ui';
import type { HabitWithMeta } from '@/db/mappers';
import type { DayMark } from '@/engine/types';
import { type Messages, useT } from '@/i18n';
import { radius, space, useColors } from '@/theme';

import { CheckButton, type CheckState } from './CheckButton';
import { HabitIcon, useHabitTint } from './HabitIcon';

type Props = {
  habit: HabitWithMeta;
  focus: boolean;
  marks: DayMark[];
  state: CheckState;
  onToggle: () => void;
  onMore: () => void;
  onPress?: () => void;
  /** Habit stacking: "After Coffee", or "Up next" once the anchor is done. */
  cue?: string | null;
  /** Its anchor was just done: draw it like the next thing to do. */
  upNext?: boolean;
  /** Break mode: the need noted on today's slip. */
  note?: string | null;
  /** Not scheduled today: shown quieter, still checkable. */
  restDay?: boolean;
  /** Scheduled days done in a row, running into today. */
  streak?: number;
};

/** Icon · name · DotStrip · big check, all in the habit's color. Rows come in priority order. */
export function HabitRow({
  habit,
  focus,
  marks,
  state,
  onToggle,
  onMore,
  onPress,
  restDay,
  streak = 0,
  cue,
  upNext,
  note,
}: Props) {
  const colors = useColors();
  const t = useT();
  const tint = useHabitTint(habit.color);
  const isBreak = habit.kind === 'break';
  const subtitle = isBreak
    ? breakSubtitle(t, state, note)
    : state === 'mini'
      ? t.today.didSmallVersion
      : state === 'skipped'
        ? t.today.restingToday
        : state === 'missed'
          ? t.today.notDoneToday
          : cue;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onMore}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: focus ? colors.focus : upNext ? colors.primary : colors.border,
          borderWidth: focus || upNext ? 1.5 : StyleSheet.hairlineWidth,
          opacity: restDay ? 0.7 : pressed ? 0.9 : 1,
        },
      ]}
    >
      <HabitIcon icon={habit.icon} color={habit.color} size={44} />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text variant="title" numberOfLines={3} style={styles.name}>
            {habit.name}
          </Text>
          {isBreak ? <Chip label={t.today.breakingChip} /> : null}
        </View>
        {subtitle ? (
          <Text variant="label" color="inkMuted" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
        <View style={styles.dotsRow}>
          <DotStrip days={marks} accent={tint.fg} />
          {streak > 0 ? (
            <Text
              variant="label"
              style={{ color: tint.fg }}
              accessibilityLabel={t.today.streakA11y(streak, isBreak)}
            >
              {t.today.streak(streak)}
            </Text>
          ) : null}
        </View>
      </View>
      <CheckButton
        state={state}
        accent={tint.fg}
        label={t.today.checkLabel(habit.name, checkLabel(t, state, isBreak))}
        hint={isBreak ? t.today.checkHintBreak : undefined}
        onPress={onToggle}
        onLongPress={onMore}
      />
    </Pressable>
  );
}

function breakSubtitle(t: Messages, state: CheckState, note?: string | null): string {
  switch (state) {
    case 'done':
      return t.today.stayedClearToday;
    case 'missed':
      return note ? t.today.slippedWithNote(note) : t.today.slippedToday;
    case 'skipped':
      return t.today.restingToday;
    default:
      return t.today.stayClearToday;
  }
}

function checkLabel(t: Messages, state: CheckState, isBreak: boolean): string {
  if (state === 'open') return isBreak ? t.today.checkOpenBreak : t.today.checkOpen;
  if (isBreak && state === 'done') return t.today.checkStayedClear;
  if (isBreak && state === 'missed') return t.today.checkSlipped;
  if (state === 'missed') return t.today.checkNotDone;
  if (state === 'mini') return t.today.checkMini;
  if (state === 'skipped') return t.today.checkSkipped;
  return t.today.checkDone;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md + 2,
    paddingVertical: space.md + 2,
    paddingStart: space.md + 2,
    paddingEnd: space.lg,
    borderRadius: radius.lg,
  },
  body: { flex: 1, gap: space.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { flexShrink: 1 },
  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
