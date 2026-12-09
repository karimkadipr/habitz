import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { space, useColors } from '@/theme';

import { Text } from './Text';

type Props = {
  title?: string;
  /** Small line above the title, e.g. today's date. */
  eyebrow?: string;
  /** Trailing element on the title row, e.g. an add button. */
  right?: ReactNode;
  children?: ReactNode;
};

/**
 * Standard tab screen: paper background, safe area, display title, scrollable content.
 * Top-level children are sections: they sit `space.section` apart.
 */
export function Screen({ title, eyebrow, right, children }: Props) {
  const colors = useColors();
  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {title ? <ScreenHeader title={title} eyebrow={eyebrow} right={right} /> : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function ScreenHeader({ title, eyebrow, right }: Omit<Props, 'children'>) {
  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        {eyebrow ? (
          <Text variant="overline" color="inkMuted">
            {eyebrow}
          </Text>
        ) : null}
        <Text variant="display" accessibilityRole="header">
          {title}
        </Text>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: space.gutter,
    paddingTop: space.lg,
    paddingBottom: space.xxxl,
    gap: space.section,
  },
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  headerText: { flex: 1, gap: space.xs },
});
