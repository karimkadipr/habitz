import { Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ValleyChart } from '@/components/habit/ValleyChart';
import { WeekBars } from '@/components/habit/WeekBars';
import { Card, Chip, EmptyState, RankBadge, SectionHeader, Text } from '@/components/ui';
import { VALLEY_HORIZON, valleyCurve, weeklyConsistency } from '@/engine/insights';
import { useKeystone } from '@/store/useKeystone';
import { space, useColors } from '@/theme';

const WEEKS = 8;

/** Plan 2 insights: consistency trend per priority rank, and the valley of disappointment. */
export default function InsightsScreen() {
  const colors = useColors();
  const { habits, logs, today, loaded } = useKeystone();
  const active = habits.filter((h) => h.state === 'active').sort((a, b) => a.priority - b.priority);
  const [pickedId, setPickedId] = useState<string | null>(null);
  if (!loaded) return null;

  const picked = active.find((h) => h.id === pickedId) ?? active[0];
  const valley = picked ? valleyCurve(picked, logs, today) : [];
  const last = valley.at(-1);

  return (
    <>
      <Stack.Screen options={{ title: 'Insights' }} />
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
        {active.length === 0 ? (
          <EmptyState
            title="Nothing to show yet"
            message="Insights appear once you have an active habit."
          />
        ) : (
          <>
            <SectionHeader title={`Consistency, last ${WEEKS} weeks`} />
            <Text variant="label" color="inkMuted">
              By priority. The top habits are the ones to protect when life gets busy.
            </Text>
            {active.map((h) => (
              <Card key={h.id}>
                <View style={styles.titleRow}>
                  <RankBadge rank={h.priority} focus={false} />
                  <Text variant="title" numberOfLines={1} style={styles.grow}>
                    {h.name}
                  </Text>
                </View>
                <WeekBars weeks={weeklyConsistency(h, logs, today, WEEKS)} />
              </Card>
            ))}

            <SectionHeader title="The valley of disappointment" />
            <Text variant="label" color="inkMuted">
              Effort adds up day by day. Results compound, so for weeks they feel smaller than the
              work. That gap is normal, not a sign it isn&apos;t working.
            </Text>
            {active.length > 1 ? (
              <View style={styles.chips}>
                {active.map((h) => (
                  <Chip
                    key={h.id}
                    label={h.name}
                    tone="primary"
                    selected={picked?.id === h.id}
                    onPress={() => setPickedId(h.id)}
                  />
                ))}
              </View>
            ) : null}
            {picked && last ? (
              <Card>
                <Text variant="title">
                  {last.votes} {last.votes === 1 ? 'vote' : 'votes'} in {last.day + 1}{' '}
                  {last.day === 0 ? 'day' : 'days'}
                </Text>
                <ValleyChart points={valley} />
                <Text variant="label" color="inkMuted">
                  {last.votes >= VALLEY_HORIZON
                    ? 'Past the valley: this is where it starts to feel automatic.'
                    : `Habits take around ${VALLEY_HORIZON} days to feel automatic. Keep voting.`}
                </Text>
                <Text variant="label" color="inkFaint">
                  Effort is your real check-ins. The results line is an illustration of compounding,
                  not a measurement.
                </Text>
              </Card>
            ) : null}
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.md, paddingBottom: space.xxl * 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
