import { useState } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { Text } from '@/components/ui';
import type { WeekPoint } from '@/engine/insights';
import { formatDate, type Messages, useT } from '@/i18n';
import { fromDateKey } from '@/lib/date';
import { space, useColors } from '@/theme';

const HEIGHT = 56;
const GAP = 6;
const RADIUS = 4;

/** Bar with only its top corners rounded, anchored to the baseline. */
function barPath(x: number, w: number, h: number): string {
  const r = Math.min(RADIUS, w / 2, h);
  const y = HEIGHT - h;
  return `M${x},${HEIGHT} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${HEIGHT} Z`;
}

type ChartText = Messages['habitPage']['chart'];

const weekLabel = (t: ChartText, w: WeekPoint) =>
  t.weekOf(formatDate(fromDateKey(w.start), t.weekPattern));

const valueLabel = (t: ChartText, w: WeekPoint) =>
  w.ratio === null ? t.nothingScheduled : t.daysOf(w.showedUp, w.scheduled);

/** Consistency per week, one hue. Tap a week to read its value. */
export function WeekBars({ weeks }: { weeks: WeekPoint[] }) {
  const colors = useColors();
  const t = useT().habitPage.chart;
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState(weeks.length - 1);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const barW = width > 0 ? (width - GAP * (weeks.length - 1)) / weeks.length : 0;
  const current = weeks[selected];

  return (
    <View style={styles.wrap}>
      <Text variant="label" color="inkMuted">
        {current ? `${weekLabel(t, current)} · ${valueLabel(t, current)}` : ' '}
      </Text>
      <View onLayout={onLayout} style={{ height: HEIGHT }}>
        {width > 0 ? (
          <Svg width={width} height={HEIGHT}>
            <Line x1={0} x2={width} y1={HEIGHT - 0.5} y2={HEIGHT - 0.5} stroke={colors.border} />
            {weeks.map((w, i) => {
              const x = i * (barW + GAP);
              if (w.ratio === null) {
                return (
                  <Circle
                    key={w.start}
                    cx={x + barW / 2}
                    cy={HEIGHT - 3}
                    r={2}
                    fill={colors.inkFaint}
                  />
                );
              }
              const h = Math.max(2, w.ratio * (HEIGHT - 2));
              return (
                <Path
                  key={w.start}
                  d={barPath(x, barW, h)}
                  fill={colors.primary}
                  opacity={i === selected ? 1 : 0.55}
                />
              );
            })}
          </Svg>
        ) : null}
        <View style={StyleSheet.absoluteFill}>
          <View style={styles.hits}>
            {weeks.map((w, i) => (
              <Pressable
                key={w.start}
                style={styles.hit}
                onPress={() => setSelected(i)}
                accessibilityRole="button"
                accessibilityLabel={`${weekLabel(t, w)}: ${valueLabel(t, w)}`}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  hits: { flex: 1, flexDirection: 'row' },
  hit: { flex: 1 },
});
