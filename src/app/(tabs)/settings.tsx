import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Chip,
  ListGroup,
  ListRow,
  Screen,
  Section,
  Segmented,
  Switch,
  Text,
  TextField,
} from '@/components/ui';
import type { Appearance } from '@/db/mappers';
import { applyReminderToUnset, deleteAllData, importAll, updateSettings } from '@/db/repo';
import { pickBackup, shareBackup } from '@/lib/backupFile';
import { cancelAllReminders, ensureNotificationPermission } from '@/lib/notifications';
import { formatTime, parseTime, REMINDER_PRESETS } from '@/lib/reminderPlan';
import { confirm, toast } from '@/store/overlay';
import { useKeystone } from '@/store/useKeystone';
import { space } from '@/theme';

const SLOT_OPTIONS = [1, 2, 3, 4, 5];
const CHECK_IN_TIMES = ['19:00', '20:00', '21:00', '22:00'];
const APPEARANCES: { value: Appearance; label: string }[] = [
  { value: 'system', label: 'Automatic' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { maxActive, habits, defaultReminderTime, appearance, checkInTime, comebackNudges } =
    useKeystone();
  const activeCount = habits.filter((h) => h.state === 'active').length;
  const unsetCount = habits.filter((h) => h.state !== 'archived' && !h.reminderTime).length;

  const [customTime, setCustomTime] = useState('');
  const parsedCustom = parseTime(customTime);
  const customInvalid = customTime.trim() !== '' && !parsedCustom;

  const setDefaultReminder = (time: string | null) => {
    updateSettings({ defaultReminderTime: time });
    if (time) ensureNotificationPermission();
  };

  const setCheckIn = (time: string | null) => {
    updateSettings({ checkInTime: time });
    if (time) ensureNotificationPermission();
  };

  const setComebacks = (on: boolean) => {
    updateSettings({ comebackNudges: on });
    if (on) ensureNotificationPermission();
  };

  const saveCustomTime = () => {
    if (!parsedCustom) return;
    setDefaultReminder(formatTime(parsedCustom.hour, parsedCustom.minute));
    setCustomTime('');
  };

  const applyToUnset = () => {
    if (!defaultReminderTime) return;
    const n = applyReminderToUnset(defaultReminderTime);
    toast(
      `${n} ${n === 1 ? 'habit' : 'habits'} will now remind you at ${defaultReminderTime}.`,
      'success',
    );
  };

  const exportData = () =>
    shareBackup().catch(() =>
      toast('Could not export. Something went wrong while preparing the file.'),
    );

  const importData = async () => {
    const picked = await pickBackup().catch(() => ({
      status: 'invalid' as const,
      error: 'Could not read that file.',
    }));
    if (picked.status === 'canceled') return;
    if (picked.status === 'invalid') {
      toast(`Could not import. ${picked.error}`);
      return;
    }
    const { backup, fileName } = picked;
    const days = backup.logs.filter((l) => l.value === 'done' || l.value === 'mini').length;
    confirm({
      title: 'Replace everything on this phone?',
      message: `${fileName}: ${backup.habits.length} habits, ${days} days shown up. What's on this phone now will be replaced.`,
      confirmLabel: 'Replace',
      destructive: true,
      onConfirm: () => {
        try {
          importAll(backup);
          toast('Backup restored. Your habits and history are back.', 'success');
        } catch {
          toast('Could not import. Nothing was changed.');
        }
      },
    });
  };

  const confirmDeleteAll = () =>
    confirm({
      title: 'Delete all data?',
      message:
        'Every habit and every day you logged will be removed from this phone. Export first if you want a copy.',
      confirmLabel: 'Delete everything',
      destructive: true,
      onConfirm: () => {
        deleteAllData();
        cancelAllReminders();
        router.replace('/onboarding');
      },
    });

  return (
    <Screen title="Settings">
      <Section
        title="Habits at a time"
        hint="How many habits you work on at once. Fewer is easier to keep up."
      >
        <Segmented
          accessibilityLabel="Habits at a time"
          options={SLOT_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
          value={maxActive}
          onChange={(n) => updateSettings({ maxActive: n })}
        />
        {activeCount > maxActive ? (
          <Text variant="label" color="inkMuted">
            You have {activeCount} active. Nothing changes until you move some to the queue.
          </Text>
        ) : null}
      </Section>

      <Section title="Look back">
        <ListGroup>
          <ListRow
            icon={{ ios: 'chart.bar.fill', android: 'bar_chart' }}
            iconTone="primary"
            title="Insights"
            subtitle="Consistency by priority, last 8 weeks"
            onPress={() => router.push('/insights')}
          />
          <ListRow
            icon={{ ios: 'calendar', android: 'calendar_month' }}
            iconTone="primary"
            title="Weekly review"
            subtitle="Look back, then plan the next week"
            onPress={() => router.push('/review')}
          />
        </ListGroup>
      </Section>

      <Section
        title="Reminders"
        hint="New habits start with this time. Each habit can still have its own, and reminders only come on the days it's scheduled."
      >
        <View style={styles.wrap}>
          <Chip
            label="None"
            tone="primary"
            selected={!defaultReminderTime}
            onPress={() => setDefaultReminder(null)}
          />
          {REMINDER_PRESETS.map((t) => (
            <Chip
              key={t}
              label={t}
              tone="primary"
              selected={defaultReminderTime === t}
              onPress={() => setDefaultReminder(t)}
            />
          ))}
          {defaultReminderTime && !REMINDER_PRESETS.includes(defaultReminderTime) ? (
            <Chip label={defaultReminderTime} tone="primary" selected onPress={() => {}} />
          ) : null}
        </View>
        <TextField
          label="Or another time (24h)"
          placeholder="08:15"
          value={customTime}
          onChangeText={setCustomTime}
          onSubmitEditing={saveCustomTime}
          onBlur={saveCustomTime}
          returnKeyType="done"
          keyboardType="numbers-and-punctuation"
          hint={customInvalid ? 'Use hours:minutes, like 08:15.' : undefined}
        />
        {defaultReminderTime && unsetCount > 0 ? (
          <Button
            label={`Use ${defaultReminderTime} for ${unsetCount} ${unsetCount === 1 ? 'habit' : 'habits'} without one`}
            variant="secondary"
            block
            onPress={applyToUnset}
          />
        ) : null}
      </Section>

      <Section
        title="Evening check-in"
        hint="One note in the evening naming the habits still open that day. Nothing comes if they're all done."
      >
        <View style={styles.wrap}>
          <Chip
            label="Off"
            tone="primary"
            selected={!checkInTime}
            onPress={() => setCheckIn(null)}
          />
          {CHECK_IN_TIMES.map((t) => (
            <Chip
              key={t}
              label={t}
              tone="primary"
              selected={checkInTime === t}
              onPress={() => setCheckIn(t)}
            />
          ))}
        </View>
        <ListGroup>
          <ListRow
            title="Nudge me when I'm away"
            subtitle="A gentle note after 3, 8 and 15 days without opening Habitz."
            trailing={
              <Switch
                value={comebackNudges}
                onChange={setComebacks}
                accessibilityLabel="Nudge me when I'm away"
              />
            }
          />
        </ListGroup>
      </Section>

      <Section title="Appearance">
        <Segmented
          accessibilityLabel="Appearance"
          options={APPEARANCES}
          value={appearance}
          onChange={(a) => updateSettings({ appearance: a })}
        />
      </Section>

      <Section title="Your data" hint="Everything stays on this phone. No account, no servers.">
        <ListGroup>
          <ListRow
            icon={{ ios: 'square.and.arrow.up', android: 'ios_share' }}
            title="Export a backup"
            onPress={exportData}
          />
          <ListRow
            icon={{ ios: 'square.and.arrow.down', android: 'download' }}
            title="Import a backup"
            onPress={importData}
          />
          <ListRow
            icon={{ ios: 'lock.fill', android: 'lock' }}
            title="Privacy"
            onPress={() => router.push('/privacy')}
          />
        </ListGroup>
        <ListGroup>
          <ListRow
            icon={{ ios: 'trash', android: 'delete' }}
            tone="danger"
            title="Delete all data"
            onPress={confirmDeleteAll}
          />
        </ListGroup>
      </Section>

      <View style={styles.footer}>
        {__DEV__ ? (
          <Button
            label="Component gallery"
            variant="ghost"
            onPress={() => router.push('/dev/components')}
          />
        ) : null}
        <Text variant="caption" color="inkFaint">
          Habitz {Constants.expoConfig?.version ?? ''}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  footer: { alignItems: 'center', gap: space.xs },
});
