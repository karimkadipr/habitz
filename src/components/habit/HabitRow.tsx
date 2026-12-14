import { Pressable, StyleSheet, View } from 'react-native';

import { Chip, DotStrip, Text } from '@/components/ui';
import type { HabitWithMeta } from '@/db/mappers';
import type { DayMark } from '@/engine/types';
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
  const tint = useHabitTint(habit.color);
  const isBreak = habit.kind === 'break';
  const subtitle = isBreak
    ? breakSubtitle(state, note)
    : state === 'mini'
      ? 'Did a small version'
      : state === 'skipped'
        ? 'Resting today'
        : state === 'missed'
          ? 'Not done today'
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
          {isBreak ? <Chip label="Breaking" /> : null}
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
              accessibilityLabel={`${streak} ${isBreak ? 'clear ' : ''}${streak === 1 ? 'day' : 'days'} in a row`}
            >
              {streakLabel(streak)}
            </Text>
          ) : null}
        </View>
      </View>
      <CheckButton
        state={state}
        accent={tint.fg}
        label={`${habit.name}: ${checkLabel(state, isBreak)}`}
        hint={
          isBreak
            ? 'Tap if you stayed clear today. Long press if you slipped or to rest today.'
            : undefined
        }
        onPress={onToggle}
        onLongPress={onMore}
      />
    </Pressable>
  );
}

/** "12-day streak": short enough to sit after the dots. */
export function streakLabel(n: number): string {
  return `${n}-day streak`;
}

function breakSubtitle(state: CheckState, note?: string | null): string {
  switch (state) {
    case 'done':
      return 'Stayed clear today';
    case 'missed':
      return note ? `Slipped · ${note}` : 'Slipped today';
    case 'skipped':
      return 'Resting today';
    default:
      return 'Stay clear today';
  }
}

function checkLabel(state: CheckState, isBreak: boolean): string {
  if (state === 'open') return isBreak ? 'not checked in yet' : 'not done yet';
  if (isBreak && state === 'done') return 'stayed clear';
  if (isBreak && state === 'missed') return 'slipped';
  if (state === 'missed') return 'not done today';
  return state;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md + 2,
    paddingVertical: space.md + 2,
    paddingLeft: space.md + 2,
    paddingRight: space.lg,
    borderRadius: radius.lg,
  },
  body: { flex: 1, gap: space.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { flexShrink: 1 },
  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
