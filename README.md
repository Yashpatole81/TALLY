# Tally

Most budget apps think your month starts on the 1st. Your bank account disagrees.

You get paid on 30 October and live on that money all through November. Tally counts it the same
way. The salary that lands on payday funds the month ahead, your savings come off the top before you
see them, and the big number on the home screen is what you can actually spend.

It's an Android and iOS app built with Expo, and it runs in a browser too. Supabase sits behind it
and SQLite sits in front of it, so it keeps working on a plane.

<p align="center">
  <img src="REFERENCE/UI/05-salary-setup.png" width="190" alt="Salary setup: monthly salary, credit date and which month it funds">
  <img src="REFERENCE/UI/12-home.png" width="190" alt="Home: available balance, next salary and recent transactions">
  <img src="REFERENCE/UI/15-add-expense-sheet.png" width="190" alt="Add Expense sheet">
  <img src="REFERENCE/UI/13-insights.png" width="190" alt="Insights: the month's spending by category">
</p>

<p align="center"><sub>These are the Figma designs. The app follows them closely and fills in what they were missing
(a savings step, a note field, a "View all" list). Calendar rows are 40pt instead of 20pt, because nobody
can hit a 20pt target with a thumb.</sub></p>

## The whole idea

```
  Fri 30 Oct             Sun 1 Nov                 Mon 30 Nov
      │                      │                         │
  salary lands           November starts           next salary lands
  ₹16,000                                          (December's money)
      │
      └──────────►  November budget
                      ₹16,000   salary
                    −  ₹3,000   savings goal, set aside first
                    ──────────
                      ₹13,000   yours to spend in November
```

If your salary lands at the start of the month instead, pick "Same month" during setup and
November's salary pays for November.

## What's in it

- Onboarding is three screens and a confirmation: your name (and a photo if you want), your salary
  and the day it lands, and a savings goal you can skip.
- Home shows what's left this month, what you've spent, when the next salary lands, which payday
  funded this month, how your goal is doing, and your last five transactions.
- Expenses and income go in through a native sheet: amount, date, a category (or a source, for
  income) and an optional note. Tap an expense or income later to edit or delete it. Savings rows open
  the goal instead.
- Insights splits a month by category, as a donut and as bars, and puts income, savings and spending
  side by side. You can go back to any month that has entries.
- Settings holds your profile, salary, payday rule, budget cycle, savings goal, currency and
  notifications.
- If you allow notifications, a local one fires at 9:00 on payday: "Your salary should land today. Your
  December budget is ready." No push server involved.
- Six currencies: INR, USD, EUR, GBP, AED and SGD. Rupees get Indian digit grouping, so a lakh reads
  ₹1,00,000.
- After the first sign-in it works offline, and syncs when you're back.

## Run it locally

### You need

- Node 26 LTS. `.nvmrc` says 26.13.0. Expo SDK 58 doesn't support Node 25, which is end-of-life anyway.
- npm 11. Every dependency is pinned to an exact version, so `npm ci` installs exactly what's in the
  lockfile.
- Expo Go for SDK 58 on your phone, or an Android emulator. Windows can't run the iOS simulator, but
  an iPhone with Expo Go works fine. No phone handy? Chrome or Edge runs the web build.
- A Supabase project. The free tier is plenty.

### 1. Install

```powershell
npm ci
Copy-Item .env.example .env     # macOS/Linux: cp .env.example .env
```

Fill in `.env` from Supabase → Project Settings → API:

| Variable                               | What goes in it                                                 |
| -------------------------------------- | --------------------------------------------------------------- |
| `EXPO_PUBLIC_SUPABASE_URL`             | The project URL, like `https://<project-ref>.supabase.co`       |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The publishable key (`sb_publishable_…`) or the legacy anon key |

Anything starting with `EXPO_PUBLIC_` gets compiled into the app. That's fine for these two: the
publishable key is public by design, and Row Level Security does the protecting. The secret or
`service_role` key never goes in this file.

Without these values the app still starts. Sign-in just tells you it isn't connected to its backend.

### 2. Create the database

The whole schema is one file, `supabase/migrations/20261107000000_init.sql`: three tables with RLS, a
trigger that creates your profile at sign-up, and a private `avatars` bucket. Run it one of two ways.

The easy way: Supabase dashboard → SQL Editor → paste the file → Run. It's plain HTTPS, so it works on
any network.

Or with the CLI:

```powershell
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push --remote
```

Leave off `--remote` and the CLI goes looking for a local Docker database on port 54322 instead.

Afterwards the Table Editor should list `profiles`, `savings_goals` and `transactions`, and Storage
should have an `avatars` bucket.

### 3. Set up auth (dashboard, once)

- Authentication → Providers → Email: keep "Confirm email" on, set the minimum password length to 8,
  and turn on leaked password protection if your plan has it.
- Google, if you want it: enable the provider and give it a Google Cloud OAuth client (type "Web
  application") that lists Supabase's callback URL.
- Authentication → URL Configuration → Redirect URLs: add `tally://auth/callback` and
  `tally://auth/reset`.
- For Expo Go, add the `exp://` versions too. When Expo starts it prints an address like
  `exp://192.168.1.20:8081`. Add `exp://192.168.1.20:8081/--/auth/callback` and
  `exp://192.168.1.20:8081/--/auth/reset`, with your own IP. They change whenever your IP does.
- For the web build, add `http://localhost:8081/auth/callback` and `http://localhost:8081/auth/reset`.

### 4. Start it

```powershell
npm start
```

Scan the QR code with Expo Go on Android, or with the Camera app on iPhone. Press `a` in the same
terminal to open it on an Android emulator or a phone plugged in over USB (`npm run android` does the
same in one step).

The first bundle is slow. On a cold cache it's about 4,800 modules and takes a few minutes. After that
Metro reuses its cache.

Open the confirmation email on the phone, not the laptop. The link has to land in the app.

### Or in a browser

Press `w` in the same terminal (or run `npm run web`) and Tally opens at `http://localhost:8081`. Chrome's
device toolbar (Ctrl+Shift+M) gives you a phone-sized window. Stick to `localhost`: over a LAN IP the
browser turns off the crypto Tally uses for its IDs.

The web build is the same app, with a few differences:

- Payday reminders only exist on the phone. Browsers can't schedule them.
- The session is kept in the browser's `localStorage`. There's no keychain to encrypt it with, so treat
  web as a testing build.
- Google sign-in takes over the tab and comes back to `/auth/callback`.
- Your data lives in one tab at a time. An email link opens a second tab, which says "Tally is open in
  another tab". Close one and reload.
- Sheets open as full pages, and dialogs are the browser's OK/Cancel boxes.

### Checks that don't need a phone

```powershell
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint (ESLint 9)
npm test            # Jest, about 20 seconds (npm run test:ci for CI mode)
npm run doctor      # expo-doctor, needs internet
```

The ~95 tests cover the pure logic: money parsing and formatting, dates, payday rules, budget math,
savings plans, insights, the deterministic IDs, form validation, row mappers, how sync sorts server
errors, and the web dialog fallback. One render test checks that the Insights donut draws its slices.
They don't touch SQLite or Supabase. That's what the next part is for.

### The ten-minute phone test

1. Sign up with email and confirm it from the phone.
2. Onboard with ₹16,000, Last working day, Following month, and a goal that saves ₹3,000 a month.
3. Home shows ₹13,000 available and "Funded by your 30 Oct salary". (That's in November 2026. The dates
   follow the calendar.)
4. Add a ₹1,200 expense under Food & groceries. Available drops to ₹11,800 and Insights shows Food at
   100%.
5. Turn on airplane mode, add another expense, swipe the app away and open it again. The expense is
   still there.
6. Turn airplane mode off, leave the app and come back to it. Both expenses show up in Supabase →
   Table Editor → `transactions`.
7. Airplane mode on again. Add one more expense, then Settings → Logout. Tally warns you that 1 change
   is only on this phone. Log out anyway and you land on Welcome, signed out. (This used to leave you
   signed in. See "Things that bit us".)
8. Airplane mode off, sign back in. You go straight to Home, no onboarding, with everything except the
   change you threw away.

To judge animations, use a release build on a real phone, ideally an old Android:
`npx expo run:android --variant release` (needs Android Studio). Expo Go and emulators don't tell you
how it really feels.

## How it works

The long version is in [docs/architecture.md](docs/architecture.md). The short one:

```
  tap Save
   │
   ▼
  SQLite on the phone ◄────── every screen reads from here
   │  the row is marked dirty
   │
   │  1.2 s after your last change, or when you come back to the app
   ▼
  sync ─── 1. push dirty rows ──────────────►  Supabase Postgres
       ◄── 2. pull what's new on the server ─  (RLS: your rows only)
```

- Money is an integer number of paise. No floats get anywhere near a rupee. Formatting is hand-written
  instead of `Intl`, so ₹1,00,000 and −₹1,200 come out the same on Hermes and in Jest.
- Dates are local `YYYY-MM-DD` strings and budget months are `YYYY-MM`. No `Date` objects drifting
  across timezones.
- "Last working day" means the last Monday to Friday of the month. Bank holidays aren't modelled. A
  custom date of the 31st becomes the 30th in April and the 28th (or 29th) in February.
- Each budget month gets one salary entry and one savings entry, written automatically. Their IDs are
  a SHA-256 of `tally:<kind>:<user>:<month>` shaped into a UUIDv8, so two phones that both come online
  after payday write the same row instead of paying you twice.
- Sync pushes before it pulls. Postgres stamps `updated_at` with the server clock, and that timestamp
  is the pull cursor. A local edit that hasn't been pushed always beats the server copy. Deletes are
  soft (`deleted_at`), so they sync too.
- Sync doesn't listen for the network coming back. It waits for your next change or for the app to
  return to the foreground.
- One bad row can't jam the queue. When Postgres rejects a row (SQLSTATE class 22 or 23), that batch is
  retried one row at a time and only the bad row stays behind.
- Savings in auto mode are (target − saved) ÷ months left, rounded up to the next whole rupee. Fixed
  mode stops once the target is reached.
- Routes sit behind `Stack.Protected`, so a deep link can't drop a signed-out user into the app. On
  sign-in, Tally pulls from the server before it picks between onboarding and Home, so a returning user
  on a new phone never sees onboarding. Offline with no local data you get "Can't reach Tally." instead
  of a fresh onboarding that could overwrite your real account.

## Security

- Every table has Row Level Security. You read and write your own rows and nothing else. Keys are
  `(user_id, id)`, foreign keys are scoped to the owner, CHECK constraints repeat the app's validation,
  `anon` has no grants, and rows are never hard-deleted.
- The app only ever holds the publishable key.
- Auth uses PKCE. Email links and the Google redirect return a one-time code that only this install can
  exchange.
- The session is encrypted at rest with AES-256-GCM. The key lives in the Keychain or Keystore
  (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`) and the ciphertext in SQLite, because SecureStore tops out around
  2 KB per value.
- Profile photos go in a private bucket under your user ID (2 MB max, JPEG, PNG or WebP) and are shown
  through signed URLs that expire after an hour.
- Android backups are off. Logout syncs what it can, warns you about anything that didn't make it, then
  wipes this phone's copy.
- Known gap: the local SQLite database isn't encrypted. It relies on the OS app sandbox. Hardening
  ideas are in [the security review](.kiro/specs/2026-11-07-tally-mvp/security-review.md).

## Things that bit us

- Logging out on a plane didn't log you out. `signOut()` defaults to global scope, which needs the
  server. When that failed, supabase-js kept the session and the error got swallowed. It now falls back
  to `scope: 'local'`. ([write-up](issues/2026-11-07-signout-offline-session/summary.md))
- One rejected row stopped all syncing. Rows were pushed 100 at a time and any error failed the whole
  batch, on every run, forever. ([write-up](issues/2026-11-07-sync-poison-row/summary.md))
- victory-native 43 wants a different Skia package than the one Expo ships, which would have put two
  copies of native Skia in the app. It's pinned at 42.0.1.
- Importing `@expo-google-fonts/inter` from the package root bundles all 18 Inter files, about 6 MB.
  The app imports its four weights one by one.
- The Figma API rate-limited us with `Retry-After: 397245`. That's four and a half days. The colours in
  `src/theme/tokens.ts` were sampled from the PNG exports instead.
- `supabase db push` from an office network: without `--remote` it went looking for local Docker, and
  with it the connection to the pooler timed out. Office networks often block the Postgres ports. The
  SQL Editor goes over HTTPS, so it doesn't have that problem.
- Opening the dev server in a browser failed with `Unable to resolve "react-native-web/dist/index"`.
  Expo Router's Radix dependencies need `react-dom`, and Expo takes `react-dom` as a sign you want web,
  but `react-native-web` wasn't installed. It is now, and web is a real target.
  ([write-up](issues/2026-11-12-web-bundle-react-native-web/summary.md))
- The Insights donut never drew its slices. victory-native's `Pie.Chart` treats a children function as
  a replacement for the slice, and ours only drew the white gaps. Testing it in a browser caught it.
  ([write-up](issues/2026-11-12-insights-donut-no-slices/summary.md))
- On web, signed-out users landed on "Nothing here". A blocked route redirected to the `(auth)` group
  itself, which isn't a page in a browser. The guards now name their targets.

## When something's off

| You see                                                      | Try this                                                                                                                                |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| "Tally is not connected to its backend yet"                  | `.env` is missing or wrong. Fix it, then restart with `npx expo start --clear`.                                                         |
| `EBADENGINE` warnings during install                         | Wrong Node version. Use 26 (see `.nvmrc`).                                                                                              |
| `db push` fails with `connect ECONNREFUSED 127.0.0.1:54322`  | Add `--remote`.                                                                                                                         |
| `db push --remote` fails with `Connection timed out`         | Your network blocks the database ports. Check with `Test-NetConnection <pooler host from the error> -Port 6543`, or use the SQL Editor. |
| The email link or Google sign-in never comes back to the app | That redirect URL isn't in Supabase's allow list (step 3), or you opened the email on the laptop.                                       |
| Expo Go says the project is incompatible                     | Update Expo Go. This project is on SDK 58.                                                                                              |
| The browser says "Tally is open in another tab"              | Only one tab can hold the local database. Close the other Tally tab, then press Try Again (it reloads the page).                        |
| The QR code scans, then loading hangs                        | Your phone and laptop have to reach each other, and office Wi-Fi often blocks that. Try a hotspot, or `npx expo start --tunnel`.        |

## Where things live

```
src/
  app/                 routes (Expo Router)
    (auth)/            welcome, sign-in, sign-up, forgot-password, reset-email-sent, check-email
    (onboarding)/      personal-details → salary-setup → savings-goal → budget-confirmation
    (tabs)/            Home (index), Insights, Settings
    auth/              deep-link handlers: callback, reset
    add-transaction    the add/edit sheet
    transactions       "View all"
    edit-*, new-password, notifications
  components/          ui/ is the Figma UI kit; the rest are feature pieces and shared forms
  domain/              pure logic, tests next to it: money, dates, salary, budget, savings, insights
  data/                SQLite, repositories, sync, monthly auto-entries, query hooks, actions
  lib/                 Supabase client, encrypted session storage, auth, avatars, notifications, haptics,
                       alerts. A *.web.ts file next to a module is its browser version
  types/               ambient types (.wasm imports for the web chart)
  stores/              Zustand session store
  theme/               design tokens
  validation/          zod schemas (error copy matches the Figma validation frames)
supabase/migrations/   schema, RLS, storage policies
assets/                tally.icon (the iOS 26 icon), images/ (Android, splash and web icons, all from LOGO/)
LOGO/                  logo masters: tally-app-icon.svg, tally-mark.svg; mocks/ has the concept board
docs/                  architecture.md, tech.md (verified API notes and version pins)
REFERENCE/             Figma exports, design notes and the widget mocks
issues/                bugs and how they were fixed
.kiro/specs/           the MVP spec, tasks, decisions and reviews
```

## The stack

For everyone who scrolled straight here: Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6,
Expo Router with typed routes, the React Compiler, NativeWind 4 on Tailwind 3, Reanimated 4, Gesture
Handler, Supabase (Auth, Postgres, Storage), expo-sqlite, TanStack Query, Zustand, Victory Native on
Skia, React Hook Form with Zod, Lucide icons and expo-notifications. Version pins, and the reasons
behind the odd ones, are in [docs/tech.md](docs/tech.md).

## Not done yet

Still open in the task list:

- A run on a real device and a release build (feel, haptics, sheets, OAuth redirects).
- The migration on a live project, with RLS tested against it.

Waiting on a decision:

- What leftover money does on payday: carry over, reset, or move into savings. Right now every month
  stands alone.
- One savings goal or several. It's one for now.
- Dark mode. There's no dark design yet, so the Appearance row says "Light" and means it.
- From the design review: a pace indicator ("spending faster than usual"), safe-to-spend per day,
  recurring bills, biometric lock, CSV/PDF export, and search on "View all".

Design source: Figma file `jxaOVylrMuefmQYcCWA71s`, exported to `REFERENCE/UI/`. If you're wondering
why something is the way it is, the answer is probably in
[decisions.md](.kiro/specs/2026-11-07-tally-mvp/decisions.md).
