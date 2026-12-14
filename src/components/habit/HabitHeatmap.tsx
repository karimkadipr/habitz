import { Pressable, StyleSheet, View } from 'react-native';

import { Dot } from '@/components/ui/DotStrip';
import { Text } from '@/components/ui';
import type { DateKey, Habit, Log } from '@/engine/types';
import { formatDate, useT } from '@/i18n';
import { fromDateKey } from '@/lib/date';
import { useColors } from '@/theme';

import { heatmapColumns } from './heatmapGrid';

/** Monday first; every other row is labelled. */
const ROW_DAYS = [1, 2, 3, 4, 5, 6, 0];

type Props = {
  habit: Habit;
  logs: Log[];
  today: DateKey;
  weeks?: number;
  cell?: number;
  /** The habit's own color for done days. */
  accent?: string;
  /** Makes past days tappable, e.g. to change what was logged. */
  onPressDay?: (date: DateKey) => void;
  /** The day being changed: drawn with a ring. */
  selected?: DateKey | null;
};

/** History grid with the same dot language as DotStrip. Columns are weeks. */
export function HabitHeatmap({
  habit,
  logs,
  today,
  weeks = 12,
  cell = 12,
  accent,
  onPressDay,
  selected,
}: Props) {
  const colors = useColors();
  const t = useT();
  const rowLabels = ROW_DAYS.map((d, i) => (i % 2 === 0 ? t.habits.dayLetter[d] : ''));
  const columns = heatmapColumns(habit, logs, today, weeks);
  const gap = cell * 0.5;

  return (
    <View
      style={styles.row}
      accessible={!onPressDay}
      accessibilityLabel={t.habitPage.heatmapA11y(weeks, habit.name)}
    >
      <View style={{ gap }}>
        {rowLabels.map((l, i) => (
          <View key={i} style={[styles.label, { height: cell }]}>
            <Text variant="caption" color="inkFaint">
              {l}
            </Text>
          </View>
        ))}
      </View>
      {columns.map((col, c) => (
        <View key={c} style={{ gap }}>
          {col.map((cellData, r) =>
            cellData.date === null ? (
              <View key={r} style={{ width: cell, height: cell }} />
            ) : onPressDay ? (
              <Pressable
                key={r}
                onPress={() => onPressDay(cellData.date!)}
                hitSlop={gap / 2}
                accessibilityRole="button"
                accessibilityLabel={formatDate(fromDateKey(cellData.date!), t.habitPage.dayPattern)}
                style={[
                  styles.cell,
                  { borderRadius: cell },
                  cellData.date === selected && { borderColor: colors.ink },
                ]}
              >
                <Dot mark={cellData.mark} size={cell} colors={colors} accent={accent} />
              </Pressable>
            ) : (
              <Dot key={r} mark={cellData.mark} size={cell} colors={colors} accent={accent} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // Columns spread over the full width of the card.
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { width: 14, justifyContent: 'center' },
  // The ring sits outside the dot: the negative margin keeps the grid from shifting.
  cell: { margin: -2, borderWidth: 1, borderColor: 'transparent', padding: 1 },
});
