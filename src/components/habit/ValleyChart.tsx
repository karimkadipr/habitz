import { useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Line, Path, Text as SvgText } from 'react-native-svg';

import { type ValleyPoint, VALLEY_HORIZON } from '@/engine/insights';
import { useT } from '@/i18n';
import { type as typeScale, useColors } from '@/theme';

const HEIGHT = 160;
const PAD = { top: 12, right: 64, bottom: 20, left: 4 };

/**
 * Effort (your real votes, dashed neutral) against an illustrative results curve
 * (solid, accent). Lines are named at their ends, so colour is never the only cue.
 */
export function ValleyChart({ points }: { points: ValleyPoint[] }) {
  const colors = useColors();
  const t = useT().habitPage.chart;
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const lastDay = points.at(-1)?.day ?? 0;
  const domain = Math.max(VALLEY_HORIZON, lastDay);
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (day: number) => PAD.left + (day / domain) * plotW;
  const y = (v: number) => PAD.top + (1 - v) * plotH;
  const path = (pick: (p: ValleyPoint) => number) =>
    points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.day)},${y(pick(p))}`).join(' ');
  const last = points.at(-1);
  const label = {
    fontFamily: typeScale.label.fontFamily,
    fontSize: typeScale.overline.fontSize,
  };

  return (
    <View onLayout={onLayout} style={styles.wrap}>
      {width > 0 && last ? (
        <Svg width={width} height={HEIGHT}>
          <Line x1={PAD.left} x2={PAD.left + plotW} y1={y(0)} y2={y(0)} stroke={colors.border} />
          <Line
            x1={x(VALLEY_HORIZON)}
            x2={x(VALLEY_HORIZON)}
            y1={PAD.top}
            y2={y(0)}
            stroke={colors.border}
            strokeDasharray="2 4"
          />
          <SvgText
            x={x(VALLEY_HORIZON)}
            y={HEIGHT - 4}
            fill={colors.inkMuted}
            textAnchor="middle"
            {...label}
          >
            {t.day(VALLEY_HORIZON)}
          </SvgText>
          <Path
            d={path((p) => p.effort)}
            stroke={colors.inkMuted}
            strokeWidth={2}
            strokeDasharray="6 4"
            fill="none"
          />
          <Path d={path((p) => p.results)} stroke={colors.primary} strokeWidth={2} fill="none" />
          <SvgText x={x(last.day) + 6} y={y(last.effort) + 4} fill={colors.inkMuted} {...label}>
            {t.effort}
          </SvgText>
          <SvgText
            x={x(last.day) + 6}
            y={Math.max(y(last.results) + 4, y(last.effort) + 18)}
            fill={colors.ink}
            {...label}
          >
            {t.results}
          </SvgText>
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: HEIGHT },
});
