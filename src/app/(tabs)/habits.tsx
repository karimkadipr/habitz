import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import ReorderableList, {
  type ReorderableListReorderEvent,
  reorderItems,
} from 'react-native-reorderable-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import { QueueRow, type RowAction, StaticRow } from '@/components/habit/QueueRow';
import { buildItems, type ListItem, readDrop } from '@/components/habit/sections';
import {
  EmptyState,
  IconButton,
  ScreenHeader,
  Section,
  SectionHeader,
  Text,
} from '@/components/ui';
import type { HabitWithMeta } from '@/db/mappers';
import { deleteHabit, reorderHabits, setHabitState } from '@/db/repo';
import { confirm, toast } from '@/store/overlay';
import { useKeystone } from '@/store/useKeystone';
import { space, useColors } from '@/theme';

type Item = ListItem<HabitWithMeta>;

const openEditor = (id?: string) =>
  router.push(id ? { pathname: '/habit/edit', params: { id } } : '/habit/edit');

const openDetail = (id: string) => router.push({ pathname: '/habit/[id]', params: { id } });

export default function HabitsScreen() {
  const colors = useColors();
  const { habits, today, maxActive, evaluation } = useKeystone();
  const [showArchived, setShowArchived] = useState(false);

  // Optimistic order right after a drop, until the DB round-trip lands.
  const [optimistic, setOptimistic] = useState<{ items: Item[]; basedOn: HabitWithMeta[] }>();
  const items = optimistic && optimistic.basedOn === habits ? optimistic.items : buildItems(habits);

  const activeCount = habits.filter((h) => h.state === 'active').length;
  const queuedCount = habits.filter((h) => h.state === 'queued').length;
  const paused = habits.filter((h) => h.state === 'paused');
  const archived = habits.filter((h) => h.state === 'archived');

  const onReorder = ({ from, to }: ReorderableListReorderEvent) => {
    const next = reorderItems(items, from, to);
    const result = readDrop(next, maxActive);
    if (!result.ok) {
      if (result.reason === 'noSlot') {
        toast(`All ${maxActive} slots are in use. Move one to the queue first, or change the limit in Settings.`);
      }
      return;
    }
    setOptimistic({ items: next, basedOn: habits });
    reorderHabits(result.ordered, today);
  };

  const rowActions = (h: HabitWithMeta): RowAction[] => [
    { label: 'Pause', onPress: () => setHabitState(h.id, 'paused', today) },
    { label: 'Archive', tone: 'muted', onPress: () => setHabitState(h.id, 'archived', today) },
  ];

  const confirmDelete = (h: HabitWithMeta) =>
    confirm({
      title: `Delete "${h.name}"?`,
      message: 'Its whole history will be removed from this phone.',
      confirmLabel: 'Delete habit',
      destructive: true,
      onConfirm: () => deleteHabit(h.id),
    });

  if (habits.length === 0) {
    return (
      <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.bg }]}>
        <View style={styles.pad}>
          <ScreenHeader title="Habits" />
          <EmptyState
            title="Start with one habit"
            message="Add the habit that matters most, with its own icon and color."
            actionLabel="Add a habit"
            onAction={() => openEditor()}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.bg }]}>
      <ReorderableList
        data={items}
        keyExtractor={(i) => i.key}
        onReorder={onReorder}
        contentContainerStyle={styles.pad}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <ScreenHeader
            title="Habits"
            right={
              <IconButton
                icon={{ ios: 'plus', android: 'add' }}
                accessibilityLabel="Add a habit"
                onPress={() => openEditor()}
              />
            }
          />
        }
        renderItem={({ item }) => {
          if (item.kind === 'header') {
            return item.section === 'active' ? (
              <View style={styles.firstHeader}>
                <SectionHeader title="Active" count={`${activeCount}/${maxActive}`} />
              </View>
            ) : (
              <View style={styles.header}>
                <SectionHeader title="Queue" count={queuedCount} />
                {queuedCount === 0 ? (
                  <Text variant="label" color="inkMuted">
                    Habits waiting their turn go here. Drag one up when you have a free slot.
                  </Text>
                ) : null}
              </View>
            );
          }
          const h = item.habit;
          return (
            <QueueRow
              habit={h}
              rank={h.priority}
              focus={evaluation.focusId === h.id}
              today={today}
              onPress={() => openDetail(h.id)}
              actions={rowActions(h)}
            />
          );
        }}
        ListFooterComponent={
          <View style={styles.footer}>
            {paused.length > 0 ? (
              <Section title="Paused" count={paused.length} gap={space.sm + 2}>
                {paused.map((h) => (
                  <StaticRow
                    key={h.id}
                    habit={h}
                    rank={h.priority}
                    today={today}
                    onPress={() => openDetail(h.id)}
                    actions={[
                      { label: 'To queue', onPress: () => setHabitState(h.id, 'queued', today) },
                      {
                        label: 'Archive',
                        tone: 'muted',
                        onPress: () => setHabitState(h.id, 'archived', today),
                      },
                    ]}
                  />
                ))}
              </Section>
            ) : null}
            {archived.length > 0 ? (
              <Section
                title="Archived"
                count={archived.length}
                gap={space.sm + 2}
                right={
                  <Text
                    variant="button"
                    color="primary"
                    accessibilityRole="button"
                    onPress={() => setShowArchived(!showArchived)}
                    suppressHighlighting
                  >
                    {showArchived ? 'Hide' : 'Show'}
                  </Text>
                }
              >
                {showArchived
                  ? archived.map((h) => (
                      <StaticRow
                        key={h.id}
                        habit={h}
                        rank={0}
                        today={today}
                        onPress={() => openDetail(h.id)}
                        actions={[
                          { label: 'Restore', onPress: () => setHabitState(h.id, 'queued', today) },
                          { label: 'Delete', tone: 'muted', onPress: () => confirmDelete(h) },
                        ]}
                      />
                    ))
                  : null}
              </Section>
            ) : null}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { paddingHorizontal: space.gutter, paddingTop: space.lg, paddingBottom: space.xxxl },
  separator: { height: space.sm + 2 },
  firstHeader: { paddingTop: space.section - space.sm - 2 },
  header: { paddingTop: space.section - space.sm - 2, gap: space.xs },
  footer: { gap: space.section, marginTop: space.section },
});
