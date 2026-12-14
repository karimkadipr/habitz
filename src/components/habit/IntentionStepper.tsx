import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { useT } from '@/i18n';
import { space, useColors } from '@/theme';

import type { IntentionSteps } from './intention';

/** Cue → habit → reward, as a small vertical stepper. The habit step is the filled one. */
export function IntentionStepper({ steps }: { steps: IntentionSteps }) {
  const colors = useColors();
  const t = useT().habitPage.intention;
  const rows = [
    steps.after ? { label: t.after, text: steps.after, main: false } : null,
    { label: t.iWill, text: steps.action, main: true },
    steps.then ? { label: t.then, text: steps.then, main: false } : null,
  ].filter((r) => r !== null);

  return (
    <View accessible accessibilityLabel={rows.map((r) => `${r.label} ${r.text}`).join(', ')}>
      {rows.map((r, i) => (
        <View key={r.label} style={styles.step}>
          <View style={styles.rail}>
            <View
              style={[
                styles.node,
                r.main
                  ? { backgroundColor: colors.primary, borderColor: colors.primary }
                  : { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            />
            {i < rows.length - 1 ? (
              <View style={[styles.line, { backgroundColor: colors.border }]} />
            ) : null}
          </View>
          <View style={styles.body}>
            <Text variant="overline" color="inkMuted">
              {r.label}
            </Text>
            <Text variant={r.main ? 'title' : 'body'}>{r.text}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const NODE = 14;

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: space.md },
  rail: { alignItems: 'center', width: NODE, paddingTop: 2 },
  node: { width: NODE, height: NODE, borderRadius: NODE / 2, borderWidth: 2 },
  line: { width: 2, flex: 1, minHeight: space.md },
  body: { flex: 1, paddingBottom: space.md, gap: 2 },
});
