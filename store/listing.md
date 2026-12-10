# Habitz: Google Play listing

Copy each field into Play Console. Character limits are Google's.

## App details

- **App name** (30): Habitz
- **Package name**: com.habitz.app (permanent once uploaded)
- **Category**: Health & Fitness (alternative: Productivity)
- **Tags**: Habit tracker, Self-improvement
- **Contact email**: [your contact email]
- **Privacy policy URL**: where you host `store/privacy-policy.md` (required, because the app reads Health Connect data)

## Short description (80)

Build small daily habits and break old ones. Private, offline, no account.

## Full description (4000)

Habitz helps you keep a few habits going, one small step at a time.

Focus on a handful of habits at once. Each day, mark them done, do a smaller version when the day is hard, or let it go. Missing a day is part of it: Habitz never shames you with red marks, it simply helps you start again.

BUILD AND BREAK
• Build new habits, like reading, walking or stretching
• Break old ones, and note what drives them and what makes them harder
• A "small version" for busy days that still counts

STAY ON TRACK
• Reminders on the days you choose, with Done and Small version buttons right on the notification
• An evening check-in that names the habits still open today
• Streaks, a 12-week history and a consistency ring for each habit
• A home-screen widget for today's habits
• Insights and a weekly review

AUTOMATIC CHECK-OFF
• Link a habit to Health Connect, and steps, exercise minutes, mindful minutes or sleep can mark it done for you

PRIVATE BY DESIGN
• No account, no ads, no analytics
• Everything stays on your phone; the app makes no network requests
• Export your data to a file, import it, or delete it all at any time

Light and dark mode included.

## Graphics

- **App icon** 512×512: `store/play-icon-512.png`
- **Feature graphic** 1024×500: `store/feature-graphic.png`
- **Phone screenshots**: at least 2, up to 8 (1080×1920 or larger, 9:16). Take them from a phone or the emulator: Today, a habit's page, the editor, Settings.

## App content answers

- **Ads**: No ads.
- **Target audience**: 18 and over (simplest; choosing under-13 brings Families policy requirements).
- **Content rating questionnaire**: Utility/productivity; no violence, sexual content, gambling, user-generated content or sharing. Expected rating: Everyone / PEGI 3.
- **Data safety**:
  - Does the app collect or share user data? **No.** Data that stays on the device is not "collected" in Google's definition.
  - Is data encrypted in transit? Not applicable (nothing is sent).
  - Can users request deletion? Yes, Settings → Delete all data, or uninstall.
- **Health Connect**: Play Console asks for a declaration for each health permission (steps, exercise, sleep, mindfulness). Purpose: "Marks a user-linked habit as done when today's value reaches the user's goal. Read only, never stored or shared." Google reviews this; expect extra review time.
- **Government app / financial features / news**: No.

## Releasing an update (keeps users' data)

1. Raise `android.versionCode` in `app.json` by 1 (and `version` if you want a new visible number, e.g. 1.0.1).
2. Keep `android.package` as `com.habitz.app`.
3. Build with the same upload key: `cd android && ./gradlew bundleRelease`, then upload `android/app/build/outputs/bundle/release/app-release.aab`.
4. Database changes only through new migrations (`npm run db:generate`); a test fails if one drops data.
