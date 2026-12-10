import { describe, expect, it } from '@jest/globals';

// The app has no Node types; Jest runs on Node, so declare just what this test reads.
declare const require: (id: string) => unknown;
declare const __dirname: string;
const { readdirSync, readFileSync } = require('fs') as {
  readdirSync(dir: string): string[];
  readFileSync(file: string, encoding: 'utf8'): string;
};
const { join } = require('path') as { join(...parts: string[]): string };

/**
 * An app update runs every new migration on the user's existing data, so from the
 * first public release on, a migration may add to the schema but never throw data away.
 * Migrations up to this one ran before release, when there were no users to lose data.
 */
const LAST_PRE_RELEASE_MIGRATION = 12;

const MIGRATIONS_DIR = join(__dirname, '..', 'migrations');

function releasedMigrations() {
  return readdirSync(MIGRATIONS_DIR)
    .filter((name) => name.endsWith('.sql'))
    .filter((name) => Number(name.slice(0, 4)) > LAST_PRE_RELEASE_MIGRATION)
    .map((name) => ({ name, sql: readFileSync(join(MIGRATIONS_DIR, name), 'utf8') }));
}

/** Drizzle rebuilds a SQLite table by copying it into `__new_x` and dropping the old one: that keeps the rows. */
function dropsData(sql: string) {
  const droppedColumn = /DROP COLUMN/i.test(sql);
  const droppedTable = /DROP TABLE/i.test(sql) && !/INSERT INTO `__new_/i.test(sql);
  return droppedColumn || droppedTable;
}

describe('migrations', () => {
  it('never drop users’ data after release', () => {
    const destructive = releasedMigrations().filter((m) => dropsData(m.sql)).map((m) => m.name);
    expect(destructive).toEqual([]);
  });

  it('are listed in the bundle the app runs', () => {
    const journal = JSON.parse(readFileSync(join(MIGRATIONS_DIR, 'meta', '_journal.json'), 'utf8'));
    const files = readdirSync(MIGRATIONS_DIR).filter((name) => name.endsWith('.sql'));
    expect(journal.entries.map((e: { tag: string }) => `${e.tag}.sql`)).toEqual(files.sort());
  });
});
