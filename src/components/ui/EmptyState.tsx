import { StyleSheet, View } from 'react-native';

import { space } from '@/theme';

import { Button } from './Button';
import { Text } from './Text';

type Props = {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, message, actionLabel, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="statement" style={styles.center}>
        {title}
      </Text>
      {message ? (
        <Text color="inkMuted" style={styles.center}>
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingVertical: space.xxl,
    paddingHorizontal: space.xl,
    gap: space.sm,
  },
  center: { textAlign: 'center' },
  action: { marginTop: space.md },
});
