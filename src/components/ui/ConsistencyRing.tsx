import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useT } from '@/i18n';
import { useColors } from '@/theme';

import { Text } from './Text';

type Props = {
  /** 0..1, or null when there isn't enough data yet. */
  value: number | null;
  size?: number;
  caption?: string;
  /** The habit's own color. Defaults to the primary moss. */
  accent?: string;
};

/** % ring over recent scheduled days. Replaces streaks. */
export function ConsistencyRing({ value, size = 112, caption, accent }: Props) {
  const t = useT();
  const colors = useColors();
  const stroke = size * 0.09;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const pct = value === null ? null : Math.round(value * 100);

  return (
    <View
      accessible
      accessibilityLabel={pct === null ? t.ui.notEnoughDays : t.ui.percentConsistency(pct)}
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.surfaceAlt}
          strokeWidth={stroke}
          fill="none"
        />
        {value !== null && value > 0 ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={accent ?? colors.primary}
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${circumference * value} ${circumference}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : null}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text variant="numeric" style={{ fontSize: size * 0.24 }}>
          {pct === null ? '–' : `${pct}%`}
        </Text>
        {caption ? (
          <Text variant="label" color="inkMuted">
            {caption}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
