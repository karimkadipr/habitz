# Keystone: Plan

A habit app built around one idea: **your habits have a priority order.**
You work on a few at a time, starting with the most important. When one slips, the app helps you bring the highest-priority one back first. Each habit has its own icon and color.

> **Changed 2026-12-09: no more levels.** Habits no longer have levels (no level ladder, no level-up/level-down suggestions). Instead each habit gets an **icon and a color**, chosen in the editor. "Did a small version" (`mini`) stays as a way to log a lighter day; it still counts.

> **Changed 2026-12-09 (later):**
> - **Identity removed.** "Who you're becoming" is gone from the editor and the detail screen; `habits.identity` dropped (migration 0010). The detail screen shows "N times shown up" / "N days clear".
> - **Done by default** (`habits.auto_done`, migration 0011). Optional per habit. Every scheduled day from activation through today counts as done unless a log says otherwise. Filled in on the fly by `withAutoDone` (engine `autoDone.ts`) inside `useKeystone`, never stored. Un-checking such a habit on Today logs `missed` instead of clearing.
> - **Streaks are back, by request.** Engine `streaks.ts`: `currentStreak` / `bestStreak` count scheduled done-or-mini days in a row; rest days and off-schedule days are passed over, and an open today doesn't break it. Shown as "N-day streak" on each Today row and on the detail screen (with the best). Still no fire icons and no "streak lost" copy.
> - **Edit any past day.** The detail screen's day list starts at 14 days and goes back to 84 ("Show earlier days"); tapping a dot in the 12-week grid edits that day too. Build habits gain a "Not done" choice. Logging a day before activation moves `activated_at` back to it (`backdateActivation`).
> - **Dark mode** was already in Settings → Appearance (Like the phone / Light / Dark); checked on the emulator.
> - **No system dialogs.** Every `Alert.alert` is gone. `@/store/overlay` (`showSheet`, `confirm`, `toast`) drives `<OverlayHost />` at the root: a Keystone bottom sheet (`components/sheet/Sheet.tsx`: spring in, drag down / tap outside / Android back to close, follows the keyboard) and a top toast for short notes. Slip and suggestion are transparent routes drawn with `RouteSheet` instead of native form sheets. Editing a day, the Today long-press menu, deletes, import and permission prompts all use sheets. Pushed screens slide in from the right; the editor and review slide up from the bottom.
> - **Spacing and type pass.** One scale in `@/theme`: `display` 34, `headline` 24 (serif), `statement` 19, `title` 16, `body` 15, `button` 15, `label` 13, `caption` 12. Spacing rhythm: `gutter` 20 at screen edges, `section` 32 between sections, `md` 12 inside one, `xs` 4 between a label and its text. New `Section`, `ScreenHeader`, `ListGroup`/`ListRow`, `Segmented`, `Switch`, `IconButton` in `components/ui`. Every screen rebuilt on it: Today (date above the title), Habits (+ button, drag handle on the right), habit page (stats card with streak, best and total), editor (grouped sections, switch for done by default, full-width icon and color grids), Settings (list rows, segmented controls), Insights, Review, Privacy, onboarding (progress bar).
> - **Short habit editor.** The form shows only kind, icon + name, days and reminder (plus "Start" when a slot is free). Tapping the icon opens an "Icon and color" sheet. Everything optional (why, planned start, cue and reward, setup, health, need, friction, cost, done by default) sits behind a collapsed "More options" row that counts what is filled in.
> - **Notifications while closed.** Local notifications are handed to the OS, so they fire with the app closed. Added: evening check-in listing open habits (Settings, default 20:00), comeback notes 3/8/15 days after the last open (re-planned on every open), a daily cap of 4 (a habit's own reminders always go out), "Done" / "Small version" / "Stayed clear" buttons on reminders that log without opening the app (`src/lib/backgroundTasks.ts`, loaded from the custom entry `index.ts` so Android can run it headless), and an `expo-background-task` refresh every ~6h that tops up the week and picks up widget ticks. Verified on the Android emulator with the process killed. iOS not yet tested on a device.
> - **Named Habitz, ready for Play.** App name Habitz, ID `com.habitz.app` (iOS bundle id the same), scheme `habitz://`, new moss/paper icon (`scripts/make-icons.py`). Release builds are signed with the upload key via `plugins/withReleaseSigning.js` (key and passwords outside the repo, in `~/.gradle/gradle.properties`). Store text, privacy policy, Play icon and feature graphic in `store/`. **To keep users' data across updates:** never change the package id or signing key, raise `android.versionCode` each release, never rename `keystone.db`, and only add migrations: `migrations.test.ts` fails if a migration after 0012 drops a table or column.
> - **Widget with a Done button (Android).** The Today widget lists all of today's habits (open first, then done), each with a check circle in its own color. A tap fills the circle at once; `modules/widget-taps` (a local Expo module) watches the widget's stored props and runs the `habitz-widget-tap` JS task, headless if the app is closed, which logs the habit and redraws the widget and reminders. Verified on the emulator with the process stopped. If that task can't run, the app picks the tick up on its next open or background refresh. Done habits can't be unticked from the widget. iPhone widget unchanged (it already had a check button).

The ideas come from *Atomic Habits*: start small (the two-minute rule), add one habit at a time, never miss twice, build by repetitions rather than calendar days.

> **Local-only.** No backend, no account, no network. All data is stored in a SQLite file on the phone (`expo-sqlite`). Data export (JSON) is the backup path for now.

Status legend: `[ ]` todo · `[~]` in progress · `[x]` done

---

## Stack

| Concern | Choice |
|---|---|
| Framework | Expo SDK 58 · React Native 0.88 · React 19.3 · TypeScript (strict) · React Compiler on |
| Navigation | `expo-router` (file routes in `src/app`), native tabs, native form sheets for suggestion sheets |
| Storage | `expo-sqlite` + `drizzle-orm` (typed schema + migrations via `drizzle-kit`) |
| State | `zustand` (UI/session state; DB is the source of truth) |
| Animation / gestures | `react-native-reanimated` 4, `react-native-gesture-handler` |
| Reorder list | `react-native-reorderable-list` |
| Graphics | `react-native-svg` (consistency ring, heatmap) |
| Dates | `date-fns` (all dates stored as local `YYYY-MM-DD` keys) |
| Device | `expo-notifications` (local only), `expo-haptics`, `expo-crypto` (`randomUUID`) |
| Fonts | Fraunces (serif) + Inter (sans) via `@expo-google-fonts/*` |
| Quality | `jest-expo` + Jest, ESLint (`eslint-config-expo`), Prettier, `tsc --noEmit` |

### Commands

```bash
npm start              # dev server (dev build needed for native modules: npx expo run:android | run:ios)
npm test               # jest
npm run typecheck      # tsc --noEmit
npm run lint           # expo lint
npm run db:generate    # after editing src/db/schema.ts → new SQL migration in src/db/migrations
```

### Folder layout

```
src/
  app/                 routes only (expo-router)
    _layout.tsx        fonts, DB migrations, root stack
    (tabs)/            Today · Habits · Settings
  components/ui/       design-system components (Text, Screen, …)
  components/habit/    feature components (HabitRow, DotStrip, FocusCard, …)
  theme/               tokens: colors, typography, spacing, motion
  db/                  schema.ts, client.ts, migrations/ (generated), repositories
  engine/              PURE rules engine: types, config, rules (no React/DB) + __tests__
  store/               zustand stores
  lib/                 helpers (dates, ids, notifications)
```

---

## Design system

Direction: **calm, warm, like a paper journal**. Based on a review of Atoms, Joi, Finch, Runna, Noom, Hevy and Beli on Mobbin. **Avoid**: fire icons, "streak lost" screens, red for misses.

### Colors (`src/theme/colors.ts`)

| Token | Light | Use |
|---|---|---|
| `bg` | `#F7F5F0` | Screen background (warm paper) |
| `surface` | `#FFFFFF` | Cards, rows |
| `surfaceAlt` | `#EFECE5` | Insets, chips, empty dots |
| `border` | `#E4E0D8` | Hairlines |
| `ink` / `inkMuted` / `inkFaint` | `#1C1B19` / `#6B6760` / `#A8A39A` | Text |
| `primary` / `primarySoft` | `#2F6F4F` / `#DCEBE2` | Done, primary actions (moss) |
| `focus` / `focusSoft` | `#E39B2D` / `#FBEBD0` | The one habit to bring back (amber) |
| `mini` | `#8FB8A0` | Small version done (still counts) |
| `missed` | `#C9C4BA` | Missed: hollow outline, **never red** |
| `danger` | `#B5483B` | Destructive actions only |

Dark tokens are live: the app follows the phone, or the Appearance choice in Settings.

### Type (`src/theme/typography.ts`)

| Variant | Font | Size/LH | Use |
|---|---|---|---|
| `display` | Fraunces 600 | 32/38 | Screen titles |
| `statement` | Fraunces 400 | 22/30 | "Why" sentence, focus card |
| `title` | Inter 600 | 17/22 | Habit names |
| `body` | Inter 400 | 15/21 | Body text |
| `label` | Inter 500 | 13/16 | Chips, meta |
| `overline` | Inter 600, caps, +0.6 | 11/14 | Section headers |
| `numeric` | Inter 600, tabular | – | Ranks, %, counts |

### Tokens (`src/theme/tokens.ts`)
4pt grid: `space` xs 4 · sm 8 · md 12 · lg 16 · xl 24 · xxl 32. Screen padding 16. Touch targets ≥ 44.
`radius` sm 8 · md 12 · lg 16 · xl 24 · pill. One soft `shadow.card`. Motion: fast 150ms, base 250ms, spring (damping 15, stiffness 180).
Haptics: light on check-off, success on unlock.

### Components

| Component | Spec |
|---|---|
| `RankBadge` | Circle with priority number; amber when the habit is the focus |
| `DotStrip` | Last 7/14 days: ● done (`primary`), ◐ mini (`mini`), ○ missed (`missed` outline), · rest/future (`inkFaint`) |
| `HabitIcon` | The habit's icon (SF Symbol on iPhone, Material Symbol on Android/web via `expo-symbols`) on a soft tile in its color |
| `HabitRow` | HabitIcon · name · DotStrip · big check, done days in the habit's color. Long-press → "Did a small version" / "Skip today" |
| `FocusCard` | `focusSoft` card, serif: "Reading slipped. Let's bring it back today. A small version counts." |
| `QueueRow` | Drag handle · rank · HabitIcon · name · schedule ("Weekdays") · planned start chip |
| `SectionHeader` | Overline + count ("ACTIVE · 3/4") |
| `ColorPicker`, `IconPicker` | Editor: 10 muted habit colors (`theme/habitColors.ts`, light + dark; amber is kept for the focus) and 28 icons (`lib/habitIcons.ts`) |
| `ConsistencyRing` | % ring over the last 21 scheduled days (replaces streaks) |
| `Heatmap` | Grid of history, same dot semantics as DotStrip |
| `SuggestionSheet` | Native form sheet: title, serif message, one primary + one secondary action |
| `Button` | primary / secondary / ghost / danger · md / lg · pill |
| `Chip`, `DayPicker`, `TextField`, `Card`, `EmptyState` | Basic building blocks |

**Copy tone:** second person, short, no guilt. Write "Welcome back" (not "You failed"), "Bring it back" (not "Streak lost"), "Start small".

---

## Plan 1: MVP (the priority queue)

### Data model (`src/db/schema.ts`, `src/engine/types.ts`)

- **Habit**: `id, name, icon, color, why?, priority (1 = highest, unique, contiguous), state (queued|active|paused|archived), scheduleDays[], reminderTime?, plannedStart?, activatedAt?`
- **Log**: `habitId, date, value (done|mini|missed|skipped)`. One per habit per day. `mini` = a small version, still counts. `skipped` = planned rest, excluded from all math.
- Levels were removed on 2026-12-09 (migration 0008 drops the `levels` table, `current_level`, `level_since` and `logs.level`; 0009 adds `icon` and `color`).
- **Settings**: `maxActive (default 3), onboarded`

Missed days: when the app opens, any **scheduled** past day of an active habit with no log counts as `missed` (computed, not stored).

### Rules engine (`src/engine/rules.ts`, pure + unit-tested; thresholds in `src/engine/config.ts`)

| Rule | Definition |
|---|---|
| **Consistency** | (done + mini) ÷ scheduled days, last 21 scheduled days |
| **Stable** | active ≥ 21 days **and** consistency ≥ 80% **and** no two misses in a row in the last 14 days |
| **At risk** | the last scheduled day was missed (never miss twice) **or** consistency over 14 days < 60% |
| **Focus** | the **highest-priority** active habit that is at risk. At most one |
| **Unlock** | nothing at risk **and** all active habits stable **and** active count < maxActive → suggest the top of the queue. If its `plannedStart` is in the future → "Starts on …" instead |
| **Priority** | reorder rewrites priorities 1..n. The Today list and focus always follow priority |

Each suggestion is shown once per trigger and can be dismissed (remember dismissals per habit and day).

Decisions made while implementing (M1):
- All windows count **scheduled** days only. Logs on non-scheduled days show in the DotStrip but don't change the math.
- Today counts only once logged, so an unlogged today is "still open", never a miss.
- (Re)activating a habit starts a fresh history (`activatedAt` = today). Days while paused or queued never count.
- Ratio rules (at risk by trend) need at least `minSampleDays` (5) of data.
- Order of suggestions: recover → unlock. Unlock is held while any habit is at risk.
- Dismissals live in a `dismissals` table (`key`, `date`), pruned on app open.
- Priority order is global: active → queue → paused. Archived habits have priority 0 and are out of the ranking.

### Screens

1. **Onboarding (3 steps)**: list your habits → drag them into priority order → choose how many to start with (1–3, default 2).
2. **Today**: FocusCard (if any) → active habits by priority with HabitRow → "3 of 4 done". No streaks.
3. **Habits**: **Active** section (slot count) + **Queue** section. Drag to reorder (moving across sections changes state). Swipe → pause/archive. "+" → editor.
4. **Habit editor** (sheet): name, **icon and color**, optional "why", days, reminder time, planned start.
5. **Habit detail**: icon, ConsistencyRing and Heatmap in the habit's color, editable recent log.
6. **Suggestion sheets**: recover, unlock.
7. **Settings**: max active slots, reminder defaults, export data as JSON, delete all data.

### Notifications (local only)
- Daily reminder per active habit at its `reminderTime`.
- "Don't miss twice" reminder on the day after a miss, **only for the focus habit**.
- Reschedule all on app open and after any habit change.

### Milestones

- [x] **M0a Setup**: Expo SDK 58 project, deps, theme tokens, fonts, SQLite + Drizzle + first migration, tabs skeleton, Jest/ESLint/Prettier, plan.md
- [x] **M0b Components**: Button, Card, Chip, RankBadge, DotStrip, SectionHeader, TextField, DayPicker, EmptyState + a hidden `/dev/components` gallery route
- [x] **M1 Engine + data**: `engine/rules.ts` test-first (consistency, stable, atRisk, focus, unlock, materialize missed days); repositories in `src/db` (habits CRUD, reorder, logs upsert); zustand store wiring
  - Done when: `npm test` covers every rule above with edge cases (rest days, month boundaries, new habit < 21 days)
- [x] **M2 Habits list**: Active/Queue sections, drag to reorder, add/edit habit (icon and color), pause/archive
  - Done when: priorities and states persist after an app restart
  - Code done: drag across the Active/Queue boundary changes state (refused past `maxActive`), swipe left → pause/archive, paused and archived sections, editor modal with icon/color/days/planned start. **Still to verify on a device.** The reminder-time field moves to M6, together with notifications.
- [x] **M3 Today**: HabitRow check-off (haptic + spring), long-press mini/skip, DotStrip, FocusCard
  - Done when: missing #1 makes it the focus; doing it clears the focus
- [x] **M4 Suggestion sheets**: recover and unlock, with dismiss memory
  - The top suggestion opens as a form sheet **once per day** when Today is on screen. After that it stays as a quiet banner (recover is the FocusCard). "Not now" hides it for the day. "Waiting for start" is a line of text, not a sheet.
- [x] **M5 Habit detail**: ConsistencyRing, Heatmap, edit past days (recomputes state)
  - Route `habit/[id]`: ring (active habits only), 12-week `HabitHeatmap`, tap one of the last 14 days → Done / Small version / Rest / Clear.
- [~] **M6 Polish**: onboarding, local notifications, empty states, settings, JSON export
  - Code done: 3-step onboarding (redirects on first launch); Settings (slots 1–5, export JSON via the share sheet, delete all data); reminder time in the editor (permission asked the first time one is set).
  - Reminders are one-off `DATE` notifications for the next 7 days, re-planned whenever data changes (`src/lib/reminderPlan.ts`, pure and tested). This respects rest days, drops today's reminder once the habit is logged, and gives the focus habit the "don't miss twice" message.
  - Reminder default (Settings → Reminders, migration 0006): new habits start with it; one button gives it to every habit that has none. Each habit can still change its own time.
  - Done when: used daily on a real phone for one week without data issues

---

## Plan 2: builds on the MVP (all still on-device)

1. [x] ~~**Identity and votes**~~ (identity removed 2026-12-09; the vote count stays as "times shown up"): an identity per habit ("I'm someone who reads"); "142 votes for *Reader*" shown next to consistency.
   - `habits.identity` (migration 0002), set in the editor. `votes()` in the engine counts every done or mini day, all time, never taken back.
2. [x] **Implementation intentions and habit stacking**: "After [habit], I will…"; the next habit's reminder fires when its anchor is checked off. Cue → habit → reward stepper (Noom style).
   - `habits.anchor_id / cue / reward` (migration 0003). Engine `stacking.ts`: an anchor only counts while it's active; chains are allowed, loops are refused in the editor (`wouldCycle`); deleting an anchor clears the link.
   - Today lists stacked habits right under their anchor. Once the anchor is done (or a small version), the stacked habit is outlined as "Up next" and a one-off nudge fires 10 minutes later (`STACK_NUDGE_MINUTES`). The nudge is cancelled as soon as the stacked habit is logged or the anchor is undone.
   - Editor: "After another habit" chips or a free-text cue, plus a reward, with a live Cue → I will → Then preview. The detail screen shows the same stepper as "The plan".
3. [x] **Weekly review**: a Sunday sheet: what slipped, reorder priorities, unlock decisions.
   - Engine `review.ts`: the week is the 7 days ending today, counted with the same scheduled history as every rule. Offered on Sunday and the 2 days after (`rules.review`) until finished; `settings.last_review_on` (migration 0004).
   - Route `/review` (modal), from a banner on Today while it's due, or from Settings any time. Sections: your week (dots + "4 of 6 days"), what slipped (adjust it / keep / pause), decisions (unlock), order for next week (up/down within Active), "Finish review".
   - Accepting a suggestion is shared with the sheet (`store/actions.ts`).
4. [x] **Break-a-habit mode**: habits you avoid, friction steps, a "what need is this filling?" prompt, a cost card.
   - `habits.kind` ('build' | 'break', chosen when the habit is created), `need`, `cost_amount`, `cost_unit`; `logs.note` (migration 0005).
   - Same engine, same rules: 'done' = stayed clear, 'missed' = slipped. No small version, no stacking (`engine/breaking.ts`: `clearDays`, `costKept`, `slipNeeds`).
   - Today: tap = stayed clear; long-press → "I slipped" opens a sheet asking what you were needing (your past answers first, then common ones), stored on the log. The FocusCard and the recover sheet say "a fresh day" and suggest the next friction step not set up yet.
   - Detail: "N days clear", a cost card ("72 € kept" over 30 days), the need and what you noted on slips, the friction checklist.
5. [x] **Environment checklist and temptation bundling** fields per habit.
   - `habits.environment` (JSON list of `{text, done}`) and `bundle`. "Make it easy" for build habits, "Make it harder" (the friction steps) for break habits; tick steps off on the detail screen.
6. [x] **Dark mode** (tokens ready) and **home-screen widgets** (today's focus + check-off).
   - Dark mode done: `useColors()` follows the phone setting; `userInterfaceStyle: automatic`, dark splash, headers and keyboard follow. Settings → Appearance overrides it (Like the phone / Light / Dark, `settings.appearance`, applied with `Appearance.setColorScheme`).
   - Widget "Today" (`expo-widgets`, `src/widgets/`): today's open habits in Today's order, focus first, plus "2 of 3". Data comes from `lib/widgetData.ts` (pure, tested); colors are the theme tokens passed in as props.
     - iPhone (iOS 17+): a check button per habit. The tap is kept by the widget itself, then written into SQLite when the app is next opened or comes to the front (`pendingWidgetChecks`: only that day, only active scheduled habits with nothing logged; anything logged in the app wins). The widget is only redrawn after that write-back, so a redraw can't lose a tick. The timeline also holds the next 2 days so it turns over at midnight by itself.
     - Android: read-only. expo-widgets can't tell a closed app about a tap there, and the app can't read the widget's stored props back, so a check-off could be lost. Tap-to-check on Android waits for that API. No `initialLayout` on Android: its build script fails on Windows (`__d is not defined`), so the widget is blank until the app has been opened once.
     - Placeholder IDs: `ios.bundleIdentifier` / `android.package` = `com.anonymous.keystone`, App Group `group.com.anonymous.keystone`. **Change both before publishing**: they can't change after release.
7. [x] **Insights**: consistency trend per priority rank, the "valley of disappointment" curve.
   - Route `/insights` (from Settings). `engine/insights.ts`: `weeklyConsistency` (8 blocks of 7 days, same history as the rules) and `valleyCurve`.
   - The valley chart plots your real cumulative votes (effort, dashed neutral) against an illustrative compounding curve (results, solid accent) reaching the 66-day mark (Lally et al.). The card says the results line is an illustration. Lines are labelled at their ends: the brand palette is too muted for two-colour encoding (checked with the dataviz validator), so one accent plus a neutral is used.
8. [x] **Health integrations** (Apple Health / Health Connect) for automatic check-offs. On-device.
   - Per habit, not a fixed mapping: the editor's "Check off automatically" links a build habit to steps, mindful minutes, exercise minutes or sleep, with a goal (`habits.health_metric / health_goal`, migration 0007). Break habits can't be linked.
   - Engine `health.ts` (tested): `healthCheckOffs` only ever writes 'done' on today's empty, scheduled day once the total reaches the goal. It never marks a miss: no data means unknown. Overlapping sessions (phone + watch) count once (`coveredMinutes`); sleep is read from 18:00 the day before to 18:00 today.
   - Read on launch and each time the app comes to the front (`lib/healthSync.ts`), foreground only, nothing stored but the "done" mark. The detail screen shows "Today so far: 4,210 steps".
   - iOS: `@kingstinct/react-native-healthkit` (read-only, no background delivery). Android: `react-native-health-connect` 5.2 (6.x needs RN 0.89), READ_STEPS / EXERCISE / SLEEP / MINDFULNESS, minSdk 26. Mindfulness on Android only where Health Connect supports it.
   - Privacy page (`/privacy`, from Settings). Before publishing on Google Play: fill in the Play Console health apps declaration.
9. [x] **Backup**: import from JSON export, and optionally the OS's own backup of the DB file.
   - Done: export writes `keystone-YYYY-MM-DD.json` and opens the share sheet (`expo-sharing`); import picks a file (`expo-document-picker`), validates it (`db/backup.ts`, tested: older exports get defaults, orphans and duplicates are dropped, broken records are named), asks before replacing, and writes in one transaction. Exports are version 2 since levels were removed; version 1 files still import (their levels are ignored, habits get the default icon and color).
   - OS backup of the DB file: on by default, nothing to add. Checked in the code and the generated project, 2026-12-09:
     - iOS: expo-sqlite keeps the DB in `Documents/SQLite`, which iCloud and computer backups include.
     - Android: the DB is in `filesDir/SQLite`; the generated manifest has `android:allowBackup="true"` and no exclusion rules, so Auto Backup (Google account, up to 25 MB) includes it.
     - Still worth one real restore on a phone before relying on it (Auto Backup runs when the phone is idle, charging and on Wi‑Fi).

Out of scope for now: backend, accounts, cloud sync, social/accountability partners (all need a server). Revisit after Plan 2.

## "Not done today" (build habits)
- Long press → "Not done today" logs `missed` for today (for habits with a time window, e.g. wake up at 9). Row shows an × and "Not done today"; tapping the check still marks it done.
- Today hides the "bring it back today" prompt and focus card for a habit marked not done today; the engine still counts it as at risk, so tomorrow's "don't miss twice" and unlock gating are unchanged.

## 2-minute version (optional)
- `habits.small_version` (build habits only), optional field under the name in the editor. Shown on the habit page, in the long-press "Did a small version" line, the "bring it back" card/sheet and the recover reminder. Never required.

## Languages: English, French, Arabic
- Strings in `src/i18n/<locale>/<namespace>.ts`; fr/ar typed against en, so a missing key fails tsc. `useT()` in components, `getT()` outside React; `formatDate` for localized dates.
- `settings.language` (null = phone language). Root layout provides the locale; background tasks set it from settings before writing text.
- Arabic is right to left: switching to/from Arabic sets I18nManager and restarts the app (local module `modules/app-restart`, Android). iOS asks the user to reopen.

## Onboarding
- No habit creation. 1) language, 2) notifications with the reasons and an "Enable notifications" button that triggers the system prompt, 3) how Habitz works (one at a time, two minutes counts, never miss twice). Ends on Today's empty state.
