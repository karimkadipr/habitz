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
import { getT, type Locale, LOCALE_NAMES, LOCALES, useLocale, useT } from '@/i18n';
import { pickBackup, shareBackup } from '@/lib/backupFile';
import { changeLanguage } from '@/lib/language';
import { cancelAllReminders, ensureNotificationPermission } from '@/lib/notifications';
import { formatTime, parseTime, REMINDER_PRESETS } from '@/lib/reminderPlan';
import { confirm, showSheet, toast } from '@/store/overlay';
import { useKeystone } from '@/store/useKeystone';
import { space } from '@/theme';

const SLOT_OPTIONS = [1, 2, 3, 4, 5];
const CHECK_IN_TIMES = ['19:00', '20:00', '21:00', '22:00'];
const APPEARANCES: Appearance[] = ['system', 'light', 'dark'];
/** Each language in its own name, so anyone can find theirs. */
const LANGUAGES = LOCALES.map((value) => ({ value, label: LOCALE_NAMES[value] }));

export default function SettingsScreen() {
  const t = useT();
  const locale = useLocale();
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
    toast(t.settings.reminders.applied(n, defaultReminderTime), 'success');
  };

  const setLanguage = (next: Locale) => {
    if (next === locale) return;
    if (changeLanguage(next) === 'reopen') showReopenSheet();
  };

  const showReopenSheet = () => {
    const strings = getT().settings.language;
    showSheet({
      title: strings.reopenTitle,
      message: strings.reopenMessage,
      actions: [{ label: strings.ok, tone: 'primary' }],
    });
  };

  const exportData = () =>
    shareBackup().catch(() => toast(t.settings.data.exportFailed));

  const importData = async () => {
    const picked = await pickBackup().catch(() => ({
      status: 'invalid' as const,
      error: t.settings.data.unreadable,
    }));
    if (picked.status === 'canceled') return;
    if (picked.status === 'invalid') {
      toast(t.settings.data.importFailed(picked.error));
      return;
    }
    const { backup, fileName } = picked;
    const days = backup.logs.filter((l) => l.value === 'done' || l.value === 'mini').length;
    confirm({
      title: t.settings.data.replaceTitle,
      message: t.settings.data.replaceMessage(fileName, backup.habits.length, days),
      confirmLabel: t.settings.data.replace,
      destructive: true,
      onConfirm: () => {
        try {
          importAll(backup);
          toast(t.settings.data.restored, 'success');
        } catch {
          toast(t.settings.data.importNothingChanged);
        }
      },
    });
  };

  const confirmDeleteAll = () =>
    confirm({
      title: t.settings.data.deleteTitle,
      message: t.settings.data.deleteMessage,
      confirmLabel: t.settings.data.deleteConfirm,
      destructive: true,
      onConfirm: () => {
        deleteAllData();
        cancelAllReminders();
        router.replace('/onboarding');
      },
    });

  return (
    <Screen title={t.settings.title}>
      <Section title={t.settings.slots.title} hint={t.settings.slots.hint}>
        <Segmented
          accessibilityLabel={t.settings.slots.title}
          options={SLOT_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
          value={maxActive}
          onChange={(n) => updateSettings({ maxActive: n })}
        />
        {activeCount > maxActive ? (
          <Text variant="label" color="inkMuted">
            {t.settings.slots.overLimit(activeCount)}
          </Text>
        ) : null}
      </Section>

      <Section title={t.settings.lookBack.title}>
        <ListGroup>
          <ListRow
            icon={{ ios: 'chart.bar.fill', android: 'bar_chart' }}
            iconTone="primary"
            title={t.settings.lookBack.insights}
            subtitle={t.settings.lookBack.insightsSubtitle}
            onPress={() => router.push('/insights')}
          />
          <ListRow
            icon={{ ios: 'calendar', android: 'calendar_month' }}
            iconTone="primary"
            title={t.settings.lookBack.review}
            subtitle={t.settings.lookBack.reviewSubtitle}
            onPress={() => router.push('/review')}
          />
        </ListGroup>
      </Section>

      <Section title={t.settings.reminders.title} hint={t.settings.reminders.hint}>
        <View style={styles.wrap}>
          <Chip
            label={t.settings.reminders.none}
            tone="primary"
            selected={!defaultReminderTime}
            onPress={() => setDefaultReminder(null)}
          />
          {REMINDER_PRESETS.map((time) => (
            <Chip
              key={time}
              label={time}
              tone="primary"
              selected={defaultReminderTime === time}
              onPress={() => setDefaultReminder(time)}
            />
          ))}
          {defaultReminderTime && !REMINDER_PRESETS.includes(defaultReminderTime) ? (
            <Chip label={defaultReminderTime} tone="primary" selected onPress={() => {}} />
          ) : null}
        </View>
        <TextField
          label={t.settings.reminders.otherTime}
          placeholder="08:15"
          value={customTime}
          onChangeText={setCustomTime}
          onSubmitEditing={saveCustomTime}
          onBlur={saveCustomTime}
          returnKeyType="done"
          keyboardType="numbers-and-punctuation"
          hint={customInvalid ? t.settings.reminders.otherTimeInvalid : undefined}
        />
        {defaultReminderTime && unsetCount > 0 ? (
          <Button
            label={t.settings.reminders.applyToUnset(defaultReminderTime, unsetCount)}
            variant="secondary"
            block
            onPress={applyToUnset}
          />
        ) : null}
      </Section>

      <Section title={t.settings.checkIn.title} hint={t.settings.checkIn.hint}>
        <View style={styles.wrap}>
          <Chip
            label={t.settings.checkIn.off}
            tone="primary"
            selected={!checkInTime}
            onPress={() => setCheckIn(null)}
          />
          {CHECK_IN_TIMES.map((time) => (
            <Chip
              key={time}
              label={time}
              tone="primary"
              selected={checkInTime === time}
              onPress={() => setCheckIn(time)}
            />
          ))}
        </View>
        <ListGroup>
          <ListRow
            title={t.settings.checkIn.nudges}
            subtitle={t.settings.checkIn.nudgesSubtitle}
            trailing={
              <Switch
                value={comebackNudges}
                onChange={setComebacks}
                accessibilityLabel={t.settings.checkIn.nudges}
              />
            }
          />
        </ListGroup>
      </Section>

      <Section title={t.settings.appearance.title}>
        <Segmented
          accessibilityLabel={t.settings.appearance.title}
          options={APPEARANCES.map((value) => ({ value, label: t.settings.appearance[value] }))}
          value={appearance}
          onChange={(a) => updateSettings({ appearance: a })}
        />
      </Section>

      <Section title={t.settings.language.title}>
        <Segmented
          accessibilityLabel={t.settings.language.title}
          options={LANGUAGES}
          value={locale}
          onChange={setLanguage}
        />
      </Section>

      <Section title={t.settings.data.title} hint={t.settings.data.hint}>
        <ListGroup>
          <ListRow
            icon={{ ios: 'square.and.arrow.up', android: 'ios_share' }}
            title={t.settings.data.export}
            onPress={exportData}
          />
          <ListRow
            icon={{ ios: 'square.and.arrow.down', android: 'download' }}
            title={t.settings.data.import}
            onPress={importData}
          />
          <ListRow
            icon={{ ios: 'lock.fill', android: 'lock' }}
            title={t.settings.data.privacy}
            onPress={() => router.push('/privacy')}
          />
        </ListGroup>
        <ListGroup>
          <ListRow
            icon={{ ios: 'trash', android: 'delete' }}
            tone="danger"
            title={t.settings.data.deleteAll}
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
          {t.settings.version(Constants.expoConfig?.version ?? '')}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  footer: { alignItems: 'center', gap: space.xs },
});
