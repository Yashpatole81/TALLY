# Review: Tally MVP

Done in-session (the user prefers no sub-agent workflows), against `spec.md`, the Figma frames
in `REFERENCE/UI/`, and `REFERENCE/DOCS/animation-guidelines.md`.

## Cycle 1: 2026-11-07

Reviewing: Groups 1–6

### Critical

- [src/lib/auth.ts `signOutRemote`] A failed global sign-out (offline) left the session stored
  locally while local data was wiped. **Fixed**: fall back to `signOut({ scope: 'local' })`.
  Issue: `issues/2026-11-07-signout-offline-session/`.

### Warning

- [src/data/sync.ts `push`] One server-rejected row failed its whole 100-row chunk forever.
  **Fixed**: on SQLSTATE 22/23 errors, retry rows one by one. Rejected rows stay dirty, and the rest
  sync. Test: `src/data/sync-errors.test.ts`. Issue: `issues/2026-11-07-sync-poison-row/`.
- [src/app/_layout.tsx] After sign-in (splash already hidden) onboarding could flash before the
  initial pull finished. **Fixed**: `LoadingOverlay` until bootstrap settles.
- [src/components/forms/use-busy.ts] Double tap could submit twice before re-render. **Fixed**: ref guard.
- [src/data/sync-scheduler.ts] A debounced sync could run after sign-out. **Fixed**: `isCurrentUser` check.
- [src/app/_layout.tsx] Root import of `@expo-google-fonts/inter` bundled all 18 font files
  (about 6 MB). **Fixed**: per-weight subpath imports, so 4 files ship.
- [package.json] Duplicate native module `expo-constants` (58.0.14 + 58.0.15 nested). **Fixed**:
  `overrides` + `npm dedupe`. `react-dom` pinned to 19.3.0 (expo-router's Radix deps peer on it).
- Lint (React Compiler rules): components created during render (`transaction-icon.tsx`),
  setState inside effect (`bootstrap.ts`), missing display names (`(tabs)/_layout.tsx`). **Fixed**.

### Suggestion

- Chips are 36pt tall. Added vertical hitSlop to reach 44pt targets.
- Calendar rows are 40pt, double the Figma's 20pt rows, so they're tappable (accessibility over pixel match).
- Settings → Savings goal showed a misleading auto amount. Now shows "by <month>" for auto plans.
- `edit-goal` remove had no error path. Added.

### Tests

- [x] All tests passing: `npm test` → 12 suites, 89 tests
- [x] Coverage of critical paths: budget math, salary dates, savings plans, insights, validation
      copy, money parsing/formatting, row mappers (untrusted input), UTF-8 codec, sync error classes
- [ ] Not covered by automated tests: repositories/sync I/O (need SQLite + Supabase), UI on device

### Verdict: FAIL (fixes applied, see cycle 2)

## Cycle 2: 2026-11-07

Reviewing: fixes from cycle 1

- `npx tsc --noEmit`: clean
- `npx expo lint`: 0 problems
- `npm test`: 12/12 suites, 89/89 tests
- `npx expo export --platform android`: bundles (4626 modules)
- `expo-doctor`: duplicates resolved. The remaining items are expected: patch versions newer than
  the 7-day quarantine, `.expo` git check (no repo by design), and a schema check that needs network.

### Verdict: PASS

## Cycle 3: 2026-11-12

Reviewing: Group 9 (web support). Self-review in the session; no review workflow (user preference).

### Critical

- None open. Fixed in this cycle: signed-out users on web landed on "Nothing here" (`/(auth)`).
  `src/app/_layout.tsx` now passes an explicit `redirectTo` to every guard.

### Warning

- None open. Fixed in this cycle:
  - [src/components/insights/expense-donut-chart.tsx] the donut drew no slices on any platform (children
    function replaced the default slice). Regression test added.
  - [src/data/db.ts] a second browser tab showed the offline screen. Now "Tally is open in another tab"
    with a reload.
  - [tailwind.config.js] NativeWind threw an uncaught dark-mode error on web.

### Suggestion

- Reloading a deep page on web (e.g. `/settings`) lands on Home: guards redirect while the session is
  still loading. Keeping the URL would need a "loading" guard state.
- Web form sheets open as full pages (react-native-screens has no web sheet).

### Tests

- [x] All tests passing: `npm test` → 15 suites, 95 tests (new: `src/lib/alert.test.ts`,
      `src/components/insights/expense-donut-chart.test.tsx`, `app-config.test.ts`)
- [x] Headless Chrome against the dev server: welcome renders; web session storage, SQLite (migrate,
      write, clear, persistence after reload), reminders stub, `showAlert`, callback URL, donut render,
      second-tab lock and recovery. No console errors.
- [x] `npx expo export -p web` succeeds; Android dev bundle builds without web modules.
- [ ] Not covered: sign-in and Google redirect on web (needs a test account), avatar upload.

### Verdict: PASS

## Cycle 4: 2026-11-29

Reviewing: Group 10 (logo). Self-review in the session; no review workflow (user preference).

### Critical

- None.

### Warning

- None open. Fixed in this cycle: the first Android foreground put the mark at 85% of the canvas. Only
  the middle 72 of 108 dp shows, so it filled 79% of the visible icon against 62% on iOS. Now 66%.

### Suggestion

- Android shows payday reminders with the app icon as the status-bar icon. A white-on-transparent
  `notification-icon.png` in the `expo-notifications` plugin would render cleaner.
- The favicon at 16 px is a blur of strokes. A thicker small-size cut of the mark would read better.

### Tests

- [x] `npm test` → 15 suites, 97 tests (new in `app-config.test.ts`: every icon and splash path in
      `app.json` exists, and every layer `tally.icon/icon.json` names is shipped)
- [x] `npm run typecheck`, `npm run lint` clean; `npx expo config --type public` resolves the new paths
- [x] `npx expo export -p web` succeeds; headless Edge screenshot of `/` shows the mark on Welcome
- [x] Check sheet of the PNGs: rounded mask, Android circle mask with the 66 dp safe zone, themed tint,
      splash at 2x, favicon at 48 and 16 px
- [ ] Not covered: `tally.icon` compiling in Xcode 26 (needs a Mac or an EAS iOS build); icons on a device

### Verdict: PASS
