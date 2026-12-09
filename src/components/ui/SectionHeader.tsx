import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { space } from '@/theme';

import { Text } from './Text';

type Props = {
  title: string;
  /** Shown after the title, e.g. "3/4". */
  count?: string | number;
  /** Optional trailing element (a ghost button, a "+"). */
  right?: ReactNode;
};

/** "ACTIVE · 3/4" */
export function SectionHeader({ title, count, right }: Props) {
  return (
    <View style={styles.row} accessibilityRole="header">
      <Text variant="overline" color="inkMuted" style={styles.title}>
        {title}
        {count !== undefined ? ` · ${count}` : ''}
      </Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 28,
    marginTop: space.sm,
  },
  title: { flexShrink: 1 },
});
