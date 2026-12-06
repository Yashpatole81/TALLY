# Tasks: Tally MVP

Spec: `.kiro/specs/2026-11-07-tally-mvp/spec.md`

## Group 1: Foundation, research, test skeletons

- [x] Research and document SDK/framework APIs | `docs/tech.md`
  - **Accept**: verified import paths/signatures for Expo Router, NativeWind, Reanimated, SQLite, Supabase, expo-crypto, Victory, notifications, zod
  - **Verify**: each entry cites the installed `.d.ts` or official doc it came from
- [x] Scaffold Expo SDK 58 in repo root without `git init` | `package.json`, `app.json`, `tsconfig.json`
  - **Packages**: exact pins listed in `package.json` (all ≥ 7 days old)
  - **Accept**: no `.git` created; `npm ls` shows no missing/invalid deps
  - **Verify**: `Test-Path .git` → False; `npm ls --depth=0`
  - **Constraints**: no git commands; create-expo-app run with git hidden from PATH
- [x] Configure NativeWind, Babel, Metro, Jest, ESLint, env | `babel.config.js`, `metro.config.js`, `tailwind.config.js`, `src/global.css`, `eslint.config.js`, `.env.example`, `.nvmrc`
  - **Accept**: `npx tsc --noEmit` passes; `npx expo export --platform android` bundles
  - **Verify**: `npm run typecheck`
- [x] Test skeletons for domain + validation | `src/domain/*.test.ts`, `src/validation/*.test.ts`
  - **Accept**: tests encode spec acceptance criteria (Figma numbers: ₹16,000 salary, ₹7,000 spent → ₹9,000 left, 56%)

## Group 2: Domain + validation (make Group 1 tests pass)

- [x] Money formatting/parsing in minor units | `src/domain/money.ts`
- [x] Calendar/date helpers | `src/domain/dates.ts`
- [x] Salary schedule (last working day, custom date, next salary, funding date) | `src/domain/salary.ts`
- [x] Budget summary + insights aggregation | `src/domain/budget.ts`, `src/domain/insights.ts`
- [x] Savings goal math (auto contribution) | `src/domain/savings.ts`
- [x] Zod schemas for every form | `src/validation/schemas.ts`
  - **Verify**: `npm test` → 12 suites / 89 tests pass

## Group 3: Data + platform services

- [x] SQLite schema, migrations, repositories | `src/data/*`
- [x] Encrypted session storage (AES-GCM + SecureStore + kv-store) | `src/lib/secure-session-storage.ts`
- [x] Supabase client, auth service (email, Google PKCE, reset) | `src/lib/supabase.ts`, `src/lib/auth.ts`
- [x] Sync engine (push dirty → pull since cursor) | `src/data/sync.ts`
- [x] Postgres schema + RLS + storage policies | `supabase/migrations/20261107000000_init.sql`
- [x] Salary reminder notifications | `src/lib/notifications.ts`

## Group 4: UI kit (Figma "Interface essentials" + "Onboarding UI kit")

- [x] Tokens, typography, Button, TextField, AmountField, RadioCard, SelectRow, InfoChip, Card, ProgressBar, ProgressRing, Calendar, MonthStepper, Screen | `src/theme`, `src/components/ui`

## Group 5: Screens

- [x] Auth: welcome, sign in, sign up, forgot password, reset email sent, check email, new password, link handlers
- [x] Onboarding: personal details, salary setup, savings goal, budget confirmation
- [x] Tabs: home, insights, settings (+ edit profile, salary, savings goal, notifications)
- [x] Sheets: add/edit expense, add/edit income; transactions list

## Group 6: Verification

- [x] `npm run typecheck`, `npm test`, `npm run lint`, `npx expo export --platform android`, `expo-doctor`

## Group 7: Reviews (sequential)

- [x] General review → `review.md` (cycle 1 FAIL → fixes → cycle 2 PASS)
- [x] Security review → `security-review.md` (PASS, suggestions logged)

## Group 8: Documentation update

- [x] Update documentation for spec changes | `README.md`, `docs/`
  - **Accept**: README covers setup (Node 26, env, Supabase migration, providers, redirect URLs), scripts, structure
  - **Verify**: `Select-String -Path README.md,docs\*.md -Pattern 'TODO|FIXME|PLACEHOLDER'` returns nothing spec-related
  - **Constraints**: don't document descoped features

## Group 9: Web support (2026-11-12)

- [x] Install react-native-web, enable web in `app.json`, Metro `wasm` assets | `package.json`, `app.json`, `metro.config.js`
  - **Packages**: `react-native-web@0.21.4` (published 2026-10-08, SDK 58 range `~0.21.4`)
  - **Accept**: Expo resolves `["ios","android","web"]`; the web page loads at `/`
  - **Verify**: `npx expo export -p web` succeeds (both `.wasm` assets emitted); headless Chrome check of the dev server
  - **Note**: COOP/COEP headers were dropped: the dev server can't attach them to its SPA page, and the async SQLite API doesn't need them (decisions.md)
- [x] Web fallbacks for native-only modules | `src/lib/*.web.ts`, `src/lib/alert.ts`, `src/lib/auth.ts`, `src/data/db.ts`, `src/data/bootstrap.ts`, `src/app/_layout.tsx`, `src/components/insights/expense-donut*.tsx`, `src/app/notifications.tsx`, `tailwind.config.js`
  - **Accept**: session storage, SQLite, dialogs, Google sign-in, reminders and the Insights donut work or degrade cleanly on web; native behaviour unchanged
  - **Verify**: `npm test` → 15 suites / 95 tests; `npm run typecheck`; `npm run lint`; Android dev bundle builds with no `.web` modules or react-native-web
  - **Found and fixed during the browser check**: signed-out `/` landed on "Nothing here" (guard redirect), NativeWind dark-mode error, second-tab database lock, donut drew no slices on any platform (`issues/2026-11-12-insights-donut-no-slices`)
- [x] Self-review and security notes → `review.md`, `security-review.md` (no review workflow: the user wants work done in-session)
- [x] Documentation update | `README.md`, `docs/tech.md`, `docs/architecture.md`, `decisions.md`, issue summaries
  - **Verify**: `Select-String -Path README.md,docs\*.md -Pattern 'TODO|FIXME|PLACEHOLDER'` returns nothing spec-related
- [!] Not verified here: signing in on web (needs a Supabase account; the agent doesn't create users in the live project), Google sign-in redirect, avatar upload from a browser

## Group 10: Logo (2026-11-29)

- [x] Tally marks logo, concept A from `LOGO/mocks/tally-logo-concepts.svg` | `LOGO/tally-app-icon.svg`, `LOGO/tally-mark.svg`, `assets/tally.icon/`, `assets/images/*.png`, `app.json`
  - **Accept**: iOS uses a one-layer Icon Composer `.icon` (ink fill, white mark); Android adaptive foreground, background and monochrome, the splash, the favicon and `icon.png` all show the mark; the template `expo.icon` is gone
  - **Verify**: `npm test` (`app-config.test.ts` checks every icon path and `.icon` layer); `npx expo config --type public`; a check sheet of the PNGs (circle mask, 66 dp safe zone, themed tint, 16 px favicon)
- [x] Welcome screen logo | `src/components/ui/tally-mark.tsx`, `src/app/(auth)/welcome.tsx`
  - **Accept**: the "T" placeholder tile is replaced by the mark, hidden from screen readers because the name sits next to it
  - **Verify**: `npm run typecheck`, `npm run lint`, `npx expo export -p web`, headless Edge screenshot of `/`
- [x] Self-review and security notes → `review.md` (cycle 4), `security-review.md` (cycle 3)
- [x] Documentation update | `README.md`, `decisions.md`
- [!] Not verified here: `tally.icon` compiling in Xcode 26 (needs a Mac or an EAS iOS build) and the icons on a device

## Not done in this environment (needs the user)

- [!] Run on a real device / release build (feel, haptics, sheets, OAuth redirects). Requires Node 26 + a dev build.
- [!] Apply the migration to a Supabase project and test RLS live. Requires project credentials.
