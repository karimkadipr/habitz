import { restartApp } from '../../modules/app-restart';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useState } from 'react';
import { I18nManager } from 'react-native';

import { db } from '@/db/client';
import { type Language, toLanguage } from '@/db/mappers';
import { updateSettings } from '@/db/repo';
import { settings } from '@/db/schema';
import { isRTLLocale, type Locale, resolveLocale, setCurrentLocale } from '@/i18n';
import { refreshReminders } from '@/lib/notifications';

/** What the caller should tell the user after a change of language. */
export type LanguageChange = 'done' | 'restarting' | 'reopen';

/**
 * Save the language and apply it. Text switches at once; a change of layout direction
 * (to or from Arabic) needs a restart, which Android does by itself.
 */
export function changeLanguage(locale: Locale): LanguageChange {
  updateSettings({ language: locale });
  setCurrentLocale(locale);
  refreshReminders();
  if (!needsNewDirection(locale)) return 'done';
  setDirection(locale);
  return restartApp() ? 'restarting' : 'reopen';
}

/** The language to show: the saved choice, else the phone's. Live, for the root layout. */
export function useAppLocale(): Locale {
  // The live query lands a moment after the first render: start from a direct read so the
  // first frame (and the layout direction) is already in the right language.
  const [initial] = useState(readSavedLanguage);
  const { data, updatedAt } = useLiveQuery(
    db.select({ language: settings.language }).from(settings),
  );
  const saved = updatedAt ? toLanguage(data[0]?.language) : initial;
  const locale = resolveLocale(saved);
  setCurrentLocale(locale);
  return locale;
}

function readSavedLanguage(): Language | null {
  const row = db.select({ language: settings.language }).from(settings).get();
  return toLanguage(row?.language);
}

/** Keep the layout direction in step with the language from the next launch on. */
export function keepDirectionInStep(locale: Locale) {
  if (needsNewDirection(locale)) setDirection(locale);
}

function needsNewDirection(locale: Locale): boolean {
  return I18nManager.isRTL !== isRTLLocale(locale);
}

function setDirection(locale: Locale) {
  const rtl = isRTLLocale(locale);
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
}
