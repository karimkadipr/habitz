import { StyleSheet, View } from 'react-native';

import { Dot } from '@/components/ui/DotStrip';
import { Text } from '@/components/ui';
import type { DateKey, Habit, Log } from '@/engine/types';
import { space, useColors } from '@/theme';

import { heatmapColumns } from './heatmapGrid';

const ROW_LABELS = ['M', '', 'W', '', 'F', '', 'S'];

type Props = {
  habit: Habit;
  logs: Log[];
  today: DateKey;
  weeks?: number;
  cell?: number;
  /** The habit's own color for done days. */
  accent?: string;
};

/** History grid with the same dot language as DotStrip. Columns are weeks. */
export function HabitHeatmap({ habit, logs, today, weeks = 12, cell = 12, accent }: Props) {
  const colors = useColors();
  const columns = heatmapColumns(habit, logs, today, weeks);
  const gap = cell * 0.5;

  return (
    <View style={styles.row} accessible accessibilityLabel={`Last ${weeks} weeks of ${habit.name}`}>
      <View style={{ gap }}>
        {ROW_LABELS.map((l, i) => (
          <View key={i} style={[styles.label, { height: cell }]}>
            <Text
              variant="label"
              color="inkFaint"
              style={{ fontSize: cell * 0.8, lineHeight: cell }}
            >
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
  row: { flexDirection: 'row', gap: space.xs + 2 },
  label: { width: 12, justifyContent: 'center' },
});
