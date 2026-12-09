import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { space } from '@/theme';

import { SectionHeader } from './SectionHeader';
import { Text } from './Text';

type Props = {
  title?: string;
  count?: string | number;
  right?: ReactNode;
  /** One or two lines under the title explaining the section. */
  hint?: string;
  /** Space between the section's own children. Default `md`. */
  gap?: number;
  style?: ViewStyle;
  children?: ReactNode;
};

/**
 * A titled group. The header hugs its content (`sm`); sections sit `space.section` apart
 * in their screen, so the eye reads groups, not a flat stack.
 */
export function Section({ title, count, right, hint, gap = space.md, style, children }: Props) {
  return (
    <View style={[styles.section, style]}>
      {title || hint ? (
        <View style={styles.head}>
          {title ? <SectionHeader title={title} count={count} right={right} /> : null}
          {hint ? (
            <Text variant="label" color="inkMuted">
              {hint}
            </Text>
          ) : null}
        </View>
      ) : null}
      <View style={{ gap }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.md },
  head: { gap: space.xs },
});
