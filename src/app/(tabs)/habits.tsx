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
import { useT } from '@/i18n';
import { confirm, toast } from '@/store/overlay';
import { useKeystone } from '@/store/useKeystone';
import { space, useColors } from '@/theme';

type Item = ListItem<HabitWithMeta>;

const openEditor = (id?: string) =>
  router.push(id ? { pathname: '/habit/edit', params: { id } } : '/habit/edit');

const openDetail = (id: string) => router.push({ pathname: '/habit/[id]', params: { id } });

export default function HabitsScreen() {
  const colors = useColors();
  const t = useT().habits;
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
        toast(t.noSlot(maxActive));
      }
      return;
    }
    setOptimistic({ items: next, basedOn: habits });
    reorderHabits(result.ordered, today);
  };

  const rowActions = (h: HabitWithMeta): RowAction[] => [
    { label: t.pause, onPress: () => setHabitState(h.id, 'paused', today) },
    { label: t.archive, tone: 'muted', onPress: () => setHabitState(h.id, 'archived', today) },
  ];

  const confirmDelete = (h: HabitWithMeta) =>
    confirm({
      title: t.deleteTitle(h.name),
      message: t.deleteMessage,
      confirmLabel: t.deleteConfirm,
      destructive: true,
      onConfirm: () => deleteHabit(h.id),
    });

  if (habits.length === 0) {
    return (
      <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.bg }]}>
        <View style={styles.pad}>
          <ScreenHeader title={t.title} />
          <EmptyState
            title={t.emptyTitle}
            message={t.emptyMessage}
            actionLabel={t.addHabit}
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
            title={t.title}
            right={
              <IconButton
                icon={{ ios: 'plus', android: 'add' }}
                accessibilityLabel={t.addHabit}
                onPress={() => openEditor()}
              />
            }
          />
        }
        renderItem={({ item }) => {
          if (item.kind === 'header') {
            return item.section === 'active' ? (
              <View style={styles.firstHeader}>
                <SectionHeader title={t.active} count={`${activeCount}/${maxActive}`} />
              </View>
            ) : (
              <View style={styles.header}>
                <SectionHeader title={t.queue} count={queuedCount} />
                {queuedCount === 0 ? (
                  <Text variant="label" color="inkMuted">
                    {t.queueEmpty}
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
              <Section title={t.paused} count={paused.length} gap={space.sm + 2}>
                {paused.map((h) => (
                  <StaticRow
                    key={h.id}
                    habit={h}
                    rank={h.priority}
                    today={today}
                    onPress={() => openDetail(h.id)}
                    actions={[
                      { label: t.toQueue, onPress: () => setHabitState(h.id, 'queued', today) },
                      {
                        label: t.archive,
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
                title={t.archived}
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
                    {showArchived ? t.hide : t.show}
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
                          { label: t.restore, onPress: () => setHabitState(h.id, 'queued', today) },
                          { label: t.delete, tone: 'muted', onPress: () => confirmDelete(h) },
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
