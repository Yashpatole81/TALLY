# Tally MVP: salary-first budgeting app

## Context

Tally is a mobile budgeting app built around the user's pay cycle: **the salary credited in one month funds
the next month's budget** ("30 Oct salary → November budget"). The source of truth for UI is the Figma file
`jxaOVylrMuefmQYcCWA71s` (18 frames, exported to `REFERENCE/UI/`). The user also asked for **savings goals**
("what are you saving for?"), with savings taken _off the top_ of the budget (mock: `REFERENCE/UI/savings-goal-onboarding.svg`,
`home-with-savings-card.svg`). Stack and motion rules: `REFERENCE/DOCS/tech-stack.md`, `animation-guidelines.md`.

## Decision

Build an Expo SDK 58 / React Native 0.88 TypeScript app in the repo root with:

- **Supabase** for auth (email/password + Google OAuth via PKCE), Postgres (profiles, transactions,
  savings goals) with RLS, and Storage (private `avatars` bucket).
- **Local-first data** in Expo SQLite: every write lands locally first and syncs to Supabase
  (push dirty rows, then pull rows changed since the last cursor).
- **Pure, unit-tested domain layer** (`src/domain`) for all money/date/budget math, independent of React.
- UI with NativeWind + Inter, matching the Figma tokens; motion with Reanimated per Emil Kowalski's rules.

Alternatives considered: AsyncStorage for session (rejected: plaintext tokens; Supabase's own guide recommends
encrypting), `@gorhom/bottom-sheet` (rejected: native `formSheet` is free and correct), NativeTabs (rejected
for now: can't reproduce the Figma tab bar, see decisions.md), a date library (rejected: the date math is
small and fully tested).

## Constraints

- Exact dependency pins, each ≥ 7 days old (see `docs/tech.md`). No git operations by the agent.
- Security: RLS is the enforcement layer, client validation is UX only. Publishable key only in the client,
  tokens encrypted at rest, input limits mirrored as DB `CHECK` constraints.
- Android, iOS and web. Web was added on 2026-11-12 so the app can be tested in a browser (decisions.md).
- Monochrome design; errors use ink (#171717) + alert icon, not red (per Figma validation frames).

## Design

### Budget model (domain)

- Money is stored in **integer minor units** (paise). Display formatting is custom: Indian grouping for INR,
  `−` (U+2212) for negatives, decimals only when non-zero.
- Budget periods are **calendar months** (`YYYY-MM`). Today's budget month is the current calendar month.
- Salary credit rule: `last_working_day` (last Mon–Fri of the month) or `custom_date` (day 1–31, clamped
  to the month's length).
- Allocation: `following_month` (salary of M−1 funds M; recommended) or `same_month` (salary of M funds M).
- For the current budget month the app ensures, idempotently via deterministic IDs:
  - one **salary** income transaction (amount = monthly salary, `occurred_on` = funding salary date),
  - one **savings contribution** (if a goal is active) dated `max(today, first day of month)`.
- `spendable = incomes − savings`, `spent = expenses`, `available = spendable − spent`,
  `% left = round(available / spendable × 100)` clamped to [0, 100].
- No rollover between months yet (**open decision**).

### Data model

SQLite and Postgres both hold `profiles`, `transactions` (`type`: expense | income | savings; `kind`:
manual | salary | savings_contribution), and `savings_goals`. Rows carry `updated_at` and `deleted_at`
(soft delete) for sync; local rows also carry a `dirty` flag. SQL: `supabase/migrations/`.

### App structure

```
src/app            Expo Router routes: (auth), (onboarding), (tabs), sheets
src/components     ui/ kit + feature components
src/domain         pure logic + tests
src/validation     zod schemas + tests
src/data           SQLite schema/repositories, sync
src/lib            supabase client, secure storage, auth, notifications, haptics
src/stores         zustand stores (session, onboarding draft)
src/theme          design tokens
```

### Flows

Welcome → Sign in / Sign up (+ Google) → Personal details (avatar optional) → Salary setup → **Savings goal
(optional, new)** → Budget confirmation → Tabs (Home, Insights, Settings). Add Expense / Add Income are
native form sheets. Forgot password → Reset email sent → (deep link) Choose new password.

### Web (added 2026-11-12)

Same code, with platform files (`*.web.ts`) only where a native module has no web build:

- `react-native-web@0.21.4` (SDK 58's version). `app.json` `platforms` lists `web`, `web.output` = `single`.
- SQLite runs on wa-sqlite: Metro bundles `.wasm`, and the dev server sends COOP/COEP headers so the
  page is cross-origin isolated (`SharedArrayBuffer`). Exclusive transactions don't exist on web.
- Session: browsers have no keychain, so the web session lives in `localStorage` (supabase-js's web default).
- Google sign-in redirects the tab (a popup loses its opener on an isolated page). Email links come back to
  `http://localhost:8081/auth/…`, which must be in Supabase's redirect allow list.
- Payday reminders are phone-only. `Alert.alert` is a no-op in react-native-web, so dialogs go through
  `src/lib/alert.ts` (browser confirm on web). The Insights donut waits for Skia's CanvasKit to load.

## Risks

- **No Supabase credentials yet.** Auth can't be exercised end to end until the user creates a project and
  fills `.env`. Mitigation: setup runbook in README, migration SQL ready.
- **Node 25 on the dev machine** is outside Expo 58's engine range. Mitigation: `.nvmrc` = 26.13.0, flagged to the user.
- **NativeWind 4 on RN 0.88**: verified by bundling with `expo export`, not yet on a device.
- **Figma API rate-limited** (Starter plan, ~4.6 days). Mitigation: values sampled from PNG exports.
- Motion feel can only be judged on a release build on a real device.
