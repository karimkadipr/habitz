/**
 * Habitz in English, French and Arabic.
 *
 * Every user-facing string lives in src/i18n/<locale>/<namespace>.ts. English is the source:
 * French and Arabic are typed against it, so a missing or misspelled key fails `tsc`.
 * Strings with values are functions: `t.today.doneOf(2, 3)`.
 *
 * - In components: `const t = useT();`
 * - Outside React (notifications, background tasks, copy helpers): `getT()`.
 */
import { format as formatDateFns } from 'date-fns';
import { ar as arDates, enUS, fr as frDates } from 'date-fns/locale';
import { getLocales } from 'expo-localization';
import { createContext, useContext } from 'react';

import { ar } from './ar';
import { en } from './en';
import { fr } from './fr';

export type Locale = 'en' | 'fr' | 'ar';
export type Messages = typeof en;

export const LOCALES: Locale[] = ['en', 'fr', 'ar'];

/** Each language's name in itself, for the picker. */
export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', fr: 'Français', ar: 'العربية' };

const messages: Record<Locale, Messages> = { en, fr, ar };
const dateLocales = { en: enUS, fr: frDates, ar: arDates };

let current: Locale = 'en';

/** The saved choice, or the phone's language when it is one we have. */
export function resolveLocale(saved: Locale | null | undefined): Locale {
  if (saved) return saved;
  const phone = getLocales()[0]?.languageCode;
  return phone === 'fr' || phone === 'ar' ? phone : 'en';
}

/** Set by the root layout, and by background tasks before they write any text. */
export function setCurrentLocale(locale: Locale) {
  current = locale;
}

export function currentLocale(): Locale {
  return current;
}

export function isRTLLocale(locale: Locale): boolean {
  return locale === 'ar';
}

/** Strings for code outside React. */
export function getT(): Messages {
  return messages[current];
}

export function getMessages(locale: Locale): Messages {
  return messages[locale];
}

export const LocaleContext = createContext<Locale>('en');

/** Strings for the current language; re-renders when it changes. */
export function useT(): Messages {
  return messages[useContext(LocaleContext)];
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** date-fns `format` in the current language. Put patterns whose word order differs in the strings. */
export function formatDate(date: Date, pattern: string, locale: Locale = current): string {
  return formatDateFns(date, pattern, { locale: dateLocales[locale] });
}
