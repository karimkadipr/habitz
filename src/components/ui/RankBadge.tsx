import { StyleSheet, View } from 'react-native';

import { useT } from '@/i18n';
import { useColors } from '@/theme';

import { Text } from './Text';

type Props = {
  rank: number;
  /** Amber when this habit is the one to bring back. */
  focus?: boolean;
  size?: number;
};

export function RankBadge({ rank, focus = false, size = 28 }: Props) {
  const t = useT();
  const colors = useColors();
  return (
    <View
      accessibilityLabel={t.ui.priority(rank)}
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: focus ? colors.focus : colors.surfaceAlt,
        },
      ]}
    >
      <Text variant="numeric" color={focus ? 'onPrimary' : 'ink'} style={{ fontSize: size * 0.46 }}>
        {rank}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
});
