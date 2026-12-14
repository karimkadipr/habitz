import { StyleSheet, View } from 'react-native';

import type { DayMark } from '@/engine/types';
import { type Messages, useT } from '@/i18n';
import { type Palette, useColors } from '@/theme';

type Props = {
  /** Oldest first. Usually 7 or 14 days. */
  days: DayMark[];
  size?: number;
  /** The habit's own color for done days. Defaults to the primary moss. */
  accent?: string;
};

function markLabels(t: Messages): Record<DayMark, string> {
  return {
    done: t.today.dotDone,
    mini: t.today.dotMini,
    missed: t.today.dotMissed,
    rest: t.today.dotRest,
    future: t.today.dotFuture,
  };
}

/**
 * ● done · ◐ mini · ○ missed (hollow, never red) · · rest / future.
 */
export function DotStrip({ days, size = 8, accent }: Props) {
  const colors = useColors();
  const t = useT();
  const done = days.filter((d) => d === 'done' || d === 'mini').length;
  const counted = days.filter((d) => d !== 'rest' && d !== 'future').length;

  return (
    <View
      accessible
      accessibilityLabel={t.today.dotsA11y(done, counted)}
      style={[styles.row, { gap: size * 0.6 }]}
    >
      {days.map((d, i) => (
        <Dot key={i} mark={d} size={size} colors={colors} accent={accent} />
      ))}
    </View>
  );
}

export function Dot({
  mark,
  size,
  colors,
  accent,
}: {
  mark: DayMark;
  size: number;
  colors: Palette;
  accent?: string;
}) {
  const labels = markLabels(useT());
  const round = { width: size, height: size, borderRadius: size / 2 };

  // A key per mark: Android keeps a reused view's old background shape when only
  // the color changes (an empty dot turning done drew as a square), so swap views.
  switch (mark) {
    case 'done':
      return (
        <View
          key="done"
          accessibilityLabel={labels.done}
          style={[round, { backgroundColor: accent ?? colors.primary }]}
        />
      );
    case 'mini':
      // Half-filled: start half mini green, end half hollow (mirrors in RTL).
      return (
        <View
          key="mini"
          accessibilityLabel={labels.mini}
          style={[round, styles.clip, { borderWidth: 1.5, borderColor: colors.mini }]}
        >
          <View style={{ width: size / 2, height: size, backgroundColor: colors.mini }} />
        </View>
      );
    case 'missed':
      return (
        <View
          key="missed"
          accessibilityLabel={labels.missed}
          style={[round, { borderWidth: 1.5, borderColor: colors.missed }]}
        />
      );
    case 'rest':
    case 'future': {
      const small = Math.max(2, size / 3);
      return (
        <View key="empty" accessibilityLabel={labels[mark]} style={[round, styles.center]}>
          <View
            style={{
              width: small,
              height: small,
              borderRadius: small / 2,
              backgroundColor: colors.inkFaint,
            }}
          />
        </View>
      );
    }
  }
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  clip: { overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
