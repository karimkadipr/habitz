import { format } from 'date-fns';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { reviewHeadline, weekTally } from '@/components/habit/reviewCopy';
import { suggestionCopy } from '@/components/habit/suggestionCopy';
import { Button, Card, DotStrip, IconButton, RankBadge, Section, Text } from '@/components/ui';
import { reorderHabits, setHabitState, updateSettings } from '@/db/repo';
import { weekReview } from '@/engine/review';
import { moveItem, sectionOrder, suggestionKey } from '@/engine/rules';
import { fromDateKey } from '@/lib/date';
import { acceptSuggestion } from '@/store/actions';
import { useKeystone } from '@/store/useKeystone';
import { space, useColors } from '@/theme';

const day = (d: string) => format(fromDateKey(d), 'MMM d');

/**
 * Plan 2 weekly review: look back at the week, settle what slipped,
 * decide on unlocks, and set the order for next week.
 */
export default function WeeklyReviewScreen() {
  const colors = useColors();
  const { habits, logs, today, evaluation, loaded } = useKeystone();
  // What the user already acted on here, so the card can say so instead of disappearing.
  const [handled, setHandled] = useState<Record<string, string>>({});
  if (!loaded) return null;

  const review = weekReview(habits, logs, today);
  const headline = reviewHeadline(review);
  const byId = (id: string) => habits.find((h) => h.id === id);
  const active = habits.filter((h) => h.state === 'active').sort((a, b) => a.priority - b.priority);
  const decisions = evaluation.suggestions.filter((s) => s.kind === 'unlock');
  const done = (key: string, note: string) => setHandled({ ...handled, [key]: note });

  const moveActive = (from: number, to: number) => {
    const activeIds = moveItem(
      active.map((h) => h.id),
      from,
      to,
    );
    const others = sectionOrder(habits).filter((id) => !activeIds.includes(id));
    const ordered = [...activeIds, ...others].flatMap((id) => {
      const h = byId(id);
      return h ? [{ id, state: h.state, previousState: h.state }] : [];
    });
    reorderHabits(ordered, today);
  };

  const finish = () => {
    updateSettings({ lastReviewOn: today });
    if (router.canGoBack()) router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Weekly review' }} />
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text variant="overline" color="inkMuted">
            {day(review.start)} – {day(review.end)}
          </Text>
          <Text variant="display">{headline.title}</Text>
          <Text variant="statement" color="inkMuted">
            {headline.message}
          </Text>
        </View>

        {review.habits.length > 0 ? (
          <Section title="Your week">
            <Card padded={false}>
              {review.habits.map((w, i) => {
                const h = byId(w.habitId);
                if (!h) return null;
                return (
                  <View
                    key={w.habitId}
                    style={[
                      styles.weekRow,
                      i > 0 && {
                        borderTopColor: colors.border,
                        borderTopWidth: StyleSheet.hairlineWidth,
                      },
                    ]}
                  >
                    <View style={styles.grow}>
                      <Text variant="title" numberOfLines={3}>
                        {h.name}
                      </Text>
                      <Text variant="label" color="inkMuted">
                        {weekTally(w, h.kind)}
                      </Text>
                    </View>
                    <DotStrip days={w.marks} />
                  </View>
                );
              })}
            </Card>
          </Section>
        ) : null}

        {review.slipped.length > 0 ? (
          <Section
            title="What slipped"
            hint="Make it smaller rather than stopping. Showing up matters more than size."
          >
            {review.slipped.map((id) => {
              const h = byId(id);
              if (!h) return null;
              const key = `slipped:${id}`;
              return (
                <Card key={id}>
                  <Text variant="title">{h.name}</Text>
                  {handled[key] ? (
                    <Text color="inkMuted">{handled[key]}</Text>
                  ) : (
                    <>
                      <Text color="inkMuted">
                        {h.kind === 'break'
                          ? 'What would make it harder to slip next week? Add a step to make it harder.'
                          : 'What would make it easier to show up next week? A smaller version, a better time or a cue.'}
                      </Text>
                      <View style={styles.actions}>
                        <Button
                          label={h.kind === 'break' ? 'Make it harder' : 'Adjust it'}
                          variant="secondary"
                          onPress={() =>
                            router.push({ pathname: '/habit/edit', params: { id: h.id } })
                          }
                        />
                        <Button
                          label="Keep it as is"
                          variant="ghost"
                          onPress={() => done(key, 'Keeping it as is.')}
                        />
                        <Button
                          label="Pause it"
                          variant="ghost"
                          onPress={() => {
                            setHabitState(h.id, 'paused', today);
                            done(key, 'Paused. It waits for you in Habits.');
                          }}
                        />
                      </View>
                    </>
                  )}
                </Card>
              );
            })}
          </Section>
        ) : null}

        {decisions.length > 0 ? (
          <Section title="Decisions">
            {decisions.map((s) => {
              const h = byId(s.habitId);
              if (!h) return null;
              const copy = suggestionCopy(s, h);
              const key = suggestionKey(s);
              return (
                <Card key={key}>
                  <Text variant="overline" color="inkMuted">
                    {copy.overline}
                  </Text>
                  <Text variant="title">{copy.title}</Text>
                  <Text color="inkMuted">{copy.message}</Text>
                  <View style={styles.actions}>
                    <Button label={copy.primary} onPress={() => acceptSuggestion(s, h, today)} />
                  </View>
                </Card>
              );
            })}
          </Section>
        ) : null}

        {active.length > 1 ? (
          <Section
            title="Order for next week"
            hint="The top one is protected first when things get busy."
          >
            <Card padded={false}>
              {active.map((h, i) => (
                <View
                  key={h.id}
                  style={[
                    styles.rankRow,
                    i > 0 && {
                      borderTopColor: colors.border,
                      borderTopWidth: StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <RankBadge rank={h.priority} focus={false} size={24} />
                  <Text variant="title" numberOfLines={3} style={styles.grow}>
                    {h.name}
                  </Text>
                  <IconButton
                    icon={{ ios: 'chevron.up', android: 'keyboard_arrow_up' }}
                    tone="plain"
                    accessibilityLabel={`Move ${h.name} up`}
                    disabled={i === 0}
                    onPress={() => moveActive(i, i - 1)}
                  />
                  <IconButton
                    icon={{ ios: 'chevron.down', android: 'keyboard_arrow_down' }}
                    tone="plain"
                    accessibilityLabel={`Move ${h.name} down`}
                    disabled={i === active.length - 1}
                    onPress={() => moveActive(i, i + 1)}
                  />
                </View>
              ))}
            </Card>
          </Section>
        ) : null}

        <Button label="Finish review" size="lg" block onPress={finish} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: space.gutter,
    paddingTop: space.lg,
    paddingBottom: space.xxxl,
    gap: space.section,
  },
  header: { gap: space.sm },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingLeft: space.lg,
    paddingRight: space.sm,
    minHeight: 52,
  },
  grow: { flex: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.sm },
});
