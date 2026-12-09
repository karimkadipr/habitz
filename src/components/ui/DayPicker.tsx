import { Pressable, StyleSheet, View } from 'react-native';

import { useColors } from '@/theme';

import { Text } from './Text';

const SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type Props = {
  /** Weekdays 0-6, 0 = Sunday. */
  value: number[];
  onChange: (days: number[]) => void;
  /** 1 = Monday first (default), 0 = Sunday first. */
  weekStartsOn?: 0 | 1;
};

export function DayPicker({ value, onChange, weekStartsOn = 1 }: Props) {
  const colors = useColors();
  const order = Array.from({ length: 7 }, (_, i) => (i + weekStartsOn) % 7);

  const toggle = (day: number) => {
    const next = value.includes(day) ? value.filter((d) => d !== day) : [...value, day];
    // Keep at least one day scheduled.
    if (next.length > 0) onChange(next.sort((a, b) => a - b));
  };

  return (
    <View style={styles.row}>
      {order.map((day) => {
        const on = value.includes(day);
        return (
          <Pressable
            key={day}
            accessibilityRole="checkbox"
            accessibilityLabel={FULL[day]}
            accessibilityState={{ checked: on }}
            onPress={() => toggle(day)}
            style={({ pressed }) => [
              styles.day,
              {
                backgroundColor: on ? colors.primary : colors.surfaceAlt,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text variant="label" color={on ? 'onPrimary' : 'inkMuted'}>
              {SHORT[day]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
