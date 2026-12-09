import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Button, Card, Chip, Screen, SectionHeader, Text, TextField } from '@/components/ui';
import type { Appearance } from '@/db/mappers';
import { applyReminderToUnset, deleteAllData, importAll, updateSettings } from '@/db/repo';
import { pickBackup, shareBackup } from '@/lib/backupFile';
import { cancelAllReminders, ensureNotificationPermission } from '@/lib/notifications';
import { formatTime, parseTime, REMINDER_PRESETS } from '@/lib/reminderPlan';
import { useKeystone } from '@/store/useKeystone';
import { space } from '@/theme';

const SLOT_OPTIONS = [1, 2, 3, 4, 5];
const APPEARANCES: { value: Appearance; label: string }[] = [
  { value: 'system', label: 'Like the phone' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { maxActive, habits, defaultReminderTime, appearance } = useKeystone();
  const activeCount = habits.filter((h) => h.state === 'active').length;
  const unsetCount = habits.filter((h) => h.state !== 'archived' && !h.reminderTime).length;

  const [customTime, setCustomTime] = useState('');
  const parsedCustom = parseTime(customTime);
  const customInvalid = customTime.trim() !== '' && !parsedCustom;

  const setDefaultReminder = (time: string | null) => {
    updateSettings({ defaultReminderTime: time });
    if (time) ensureNotificationPermission();
  };

  const saveCustomTime = () => {
    if (!parsedCustom) return;
    setDefaultReminder(formatTime(parsedCustom.hour, parsedCustom.minute));
    setCustomTime('');
  };

  const applyToUnset = () => {
    if (!defaultReminderTime) return;
    const n = applyReminderToUnset(defaultReminderTime);
    Alert.alert(
      'Reminders set',
      `${n} ${n === 1 ? 'habit' : 'habits'} will now remind you at ${defaultReminderTime}.`,
    );
  };

  const exportData = () =>
    shareBackup().catch(() =>
      Alert.alert('Could not export', 'Something went wrong while preparing the file.'),
    );

  const importData = async () => {
    const picked = await pickBackup().catch(() => ({
      status: 'invalid' as const,
      error: 'Could not read that file.',
    }));
    if (picked.status === 'canceled') return;
    if (picked.status === 'invalid') {
      Alert.alert('Could not import', picked.error);
      return;
    }
    const { backup, fileName } = picked;
    const days = backup.logs.filter((l) => l.value === 'done' || l.value === 'mini').length;
    Alert.alert(
      'Replace everything on this phone?',
      `${fileName}: ${backup.habits.length} habits, ${days} days shown up. What's on this phone now will be replaced.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Replace',
          style: 'destructive',
          onPress: () => {
            try {
              importAll(backup);
              Alert.alert('Backup restored', 'Your habits and history are back.');
            } catch {
              Alert.alert('Could not import', 'Nothing was changed.');
            }
          },
        },
      ],
    );
  };

  const confirmDeleteAll = () =>
    Alert.alert(
      'Delete all data?',
      'Every habit and every day you logged will be removed from this phone. Export first if you want a copy.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete everything',
          style: 'destructive',
          onPress: () => {
            deleteAllData();
            cancelAllReminders();
            router.replace('/onboarding');
          },
        },
      ],
    );

  return (
    <Screen title="Settings">
      <SectionHeader title="Habits at a time" />
      <Card>
        <Text color="inkMuted">
          How many habits you work on at once. Fewer is easier to keep up.
        </Text>
        <View style={styles.chips}>
          {SLOT_OPTIONS.map((n) => (
            <Chip
              key={n}
              label={String(n)}
              tone="primary"
              selected={maxActive === n}
              onPress={() => updateSettings({ maxActive: n })}
            />
          ))}
        </View>
        {activeCount > maxActive ? (
          <Text variant="label" color="inkMuted">
            You have {activeCount} active. Nothing changes until you move some to the queue.
          </Text>
        ) : null}
      </Card>

      <SectionHeader title="Insights" />
      <Card>
        <Text color="inkMuted">
          Consistency by priority over the last 8 weeks, and where you are in the valley of
          disappointment.
        </Text>
        <Button
          label="Open insights"
          variant="secondary"
          onPress={() => router.push('/insights')}
        />
      </Card>

      <SectionHeader title="Weekly review" />
      <Card>
        <Text color="inkMuted">
          Offered on Sundays: look back at the week, decide what to start next and set the order for
          the next one.
        </Text>
        <Button
          label="Review this week"
          variant="secondary"
          onPress={() => router.push('/review')}
        />
      </Card>

      <SectionHeader title="Reminders" />
      <Card>
        <Text color="inkMuted">
          New habits start with this reminder time. You can still change it on each habit, and
          reminders only come on the days a habit is scheduled.
        </Text>
        <View style={styles.wrap}>
          <Chip
            label="None"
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
            label={`Use ${defaultReminderTime} for ${unsetCount} ${unsetCount === 1 ? 'habit' : 'habits'} with no reminder`}
            variant="secondary"
            onPress={applyToUnset}
          />
        ) : null}
      </Card>

      <SectionHeader title="Appearance" />
      <Card>
        <View style={styles.wrap}>
          {APPEARANCES.map((a) => (
            <Chip
              key={a.value}
              label={a.label}
              tone="primary"
              selected={appearance === a.value}
              onPress={() => updateSettings({ appearance: a.value })}
            />
          ))}
        </View>
      </Card>

      <SectionHeader title="Your data" />
      <Card>
        <Text color="inkMuted">
          Everything is stored on this phone only. No account, no servers.
        </Text>
        <Button label="Export a backup" variant="secondary" onPress={exportData} />
        <Button label="Import a backup" variant="secondary" onPress={importData} />
        <Button label="Privacy" variant="ghost" onPress={() => router.push('/privacy')} />
        <Button label="Delete all data" variant="danger" onPress={confirmDeleteAll} />
      </Card>

      {__DEV__ ? (
        <Button
          label="Component gallery"
          variant="ghost"
          onPress={() => router.push('/dev/components')}
        />
      ) : null}

      <Text variant="label" color="inkFaint" style={styles.version}>
        Keystone {Constants.expoConfig?.version ?? ''}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.sm },
  version: { textAlign: 'center', marginTop: space.lg },
});
