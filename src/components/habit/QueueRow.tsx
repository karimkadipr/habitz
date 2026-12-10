import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useReorderableDrag } from 'react-native-reorderable-list';

import { Chip, RankBadge, Text } from '@/components/ui';
import type { HabitWithMeta } from '@/db/mappers';
import { fromDateKey } from '@/lib/date';
import { type ColorToken, radius, space, useColors } from '@/theme';

import { HabitIcon } from './HabitIcon';
import { scheduleLabel } from './scheduleLabel';

export type RowAction = { label: string; onPress: () => void; tone?: 'neutral' | 'muted' };

type Props = {
  habit: HabitWithMeta;
  rank: number;
  focus?: boolean;
  today: string;
  onPress: () => void;
  /** Revealed by swiping the row left. */
  actions: RowAction[];
};

/** A habit in the Habits list: drag handle · rank · icon · name · start chip. */
export function QueueRow(props: Props) {
  const drag = useReorderableDrag();
  return <QueueRowView {...props} onDrag={drag} />;
}

/** Same row outside a reorderable list (paused / archived). */
export function StaticRow(props: Props) {
  return <QueueRowView {...props} />;
}

function QueueRowView({
  habit,
  rank,
  focus,
  today,
  onPress,
  actions,
  onDrag,
}: Props & { onDrag?: () => void }) {
  const colors = useColors();
  const startsLater = habit.state === 'queued' && habit.plannedStart && habit.plannedStart > today;

  const renderActions = (_p: unknown, _t: unknown, methods: SwipeableMethods) => (
    <View style={styles.actions}>
      {actions.map((a) => {
        const bg: ColorToken = a.tone === 'muted' ? 'inkMuted' : 'surfaceAlt';
        return (
          <Pressable
            key={a.label}
            accessibilityRole="button"
            onPress={() => {
              methods.close();
              a.onPress();
            }}
            style={[styles.action, { backgroundColor: colors[bg] }]}
          >
            <Text variant="label" color={a.tone === 'muted' ? 'onPrimary' : 'ink'}>
              {a.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <Swipeable
      friction={2}
      rightThreshold={40}
      renderRightActions={renderActions}
      containerStyle={styles.swipe}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${habit.name}, priority ${rank}`}
        accessibilityHint="Opens the habit. Swipe left for more actions."
        accessibilityActions={actions.map((a) => ({ name: a.label, label: a.label }))}
        onAccessibilityAction={(e) =>
          actions.find((a) => a.label === e.nativeEvent.actionName)?.onPress()
        }
        style={({ pressed }) => [
          styles.row,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: pressed ? 0.85 : 1,
          },
          !onDrag && styles.noHandle,
        ]}
      >
        {rank > 0 ? <RankBadge rank={rank} focus={focus} size={24} /> : null}
        <HabitIcon icon={habit.icon} color={habit.color} size={40} />
        <View style={styles.body}>
          <Text variant="title" numberOfLines={3}>
            {habit.name}
          </Text>
          <Text variant="label" color="inkMuted" numberOfLines={1}>
            {scheduleLabel(habit.scheduleDays)}
          </Text>
        </View>
        {startsLater ? (
          <Chip
            label={`Starts ${format(fromDateKey(habit.plannedStart!), 'MMM d')}`}
            tone="primary"
          />
        ) : null}
        {onDrag ? (
          <Pressable
            accessibilityLabel="Drag to reorder"
            delayLongPress={120}
            onLongPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onDrag();
            }}
            hitSlop={8}
            style={styles.handle}
          >
            {[0, 1, 2].map((i) => (
              <View key={i} style={[styles.grip, { backgroundColor: colors.inkFaint }]} />
            ))}
          </Pressable>
        ) : null}
      </Pressable>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  swipe: { borderRadius: radius.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 68,
    paddingVertical: space.md,
    paddingLeft: space.md + 2,
    paddingRight: space.xs,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  noHandle: { paddingRight: space.lg },
  handle: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center', gap: 3 },
  grip: { width: 16, height: 2, borderRadius: 1 },
  body: { flex: 1, gap: space.xxs },
  actions: { flexDirection: 'row', alignItems: 'stretch', paddingLeft: space.sm, gap: space.xs },
  action: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
  },
});
