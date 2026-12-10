import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

/**
 * The whole app's data lives in this one file on the phone.
 * Never rename it: an app update finds the user's data by this name. (It keeps the
 * app's working title from before it was called Habitz.)
 */
export const sqlite = openDatabaseSync('keystone.db', { enableChangeListener: true });
sqlite.execSync('PRAGMA foreign_keys = ON;');

export const db = drizzle(sqlite, { schema });
export { schema };
