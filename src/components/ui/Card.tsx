import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { radius, shadow, space, useColors } from '@/theme';

type Props = {
  children?: ReactNode;
  /** `focus` = the warm amber card used for the habit to bring back. */
  tone?: 'surface' | 'focus' | 'inset';
  padded?: boolean;
  style?: ViewStyle;
};

export function Card({ children, tone = 'surface', padded = true, style }: Props) {
  const colors = useColors();
  const backgroundColor =
    tone === 'focus' ? colors.focusSoft : tone === 'inset' ? colors.surfaceAlt : colors.surface;

  return (
    <View
      style={[
        styles.base,
        padded && styles.padded,
        { backgroundColor },
        tone === 'surface' && [shadow.card, { borderColor: colors.border }],
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  padded: { padding: space.lg, gap: space.sm },
});
