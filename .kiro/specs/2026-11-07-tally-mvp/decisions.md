# Decisions: Tally MVP

## 2026-11-07: Scaffold without git

**Context**: `create-expo-app@5.0.0` has no `--no-git` flag and runs `git init` + first commit when git is on PATH (the user's standing rule is no git operations).
**Decision**: Ran it with git filtered out of `PATH` for that process only (its `isGitInstalledAsync()` check then skips init), in a temp folder, then copied config/assets into the root.
**Rationale**: Honors the rule without touching git. Verified no `.git` was created.

## 2026-11-07: Work done in-session

**Context**: The spec workflow suggests spawning coder/reviewer sub-agents.
**Decision**: Implement and review directly in this session.
**Rationale**: The user wants work done in-session and workflows only with explicit permission.

## 2026-11-07: JS tabs instead of NativeTabs

**Context**: Emil's guidance prefers `NativeTabs`. The Figma tab bar is a flat white bar with a hairline top border and Lucide-style stroke icons.
**Decision**: `Tabs` from `expo-router/js-tabs` with `animation: 'none'` (tabs never slide), Lucide icons, Figma colors.
**Rationale**: NativeTabs only takes image/SF-symbol icons and renders the platform bar (iOS 26 glass), so it can't match the design. Easy to switch later if the design changes.

## 2026-11-07: victory-native 42.0.1 (not 43)

**Context**: 43.x peers on the unscoped `react-native-skia` package; SDK 58 bundles `@shopify/react-native-skia@2.14.0`.
**Decision**: Pin 42.0.1 (peers `@shopify/react-native-skia >=2.6.0 <3`).
**Rationale**: Avoids shipping two native Skia modules.

## 2026-11-07: Encrypted session storage

**Context**: Supabase tokens must persist across launches; SecureStore caps values at ~2 KB.
**Decision**: AES-256-GCM key in SecureStore (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`), ciphertext in `expo-sqlite/kv-store`, via `expo-crypto`'s AES API.
**Rationale**: This is Supabase's documented "LargeSecureStore" pattern, but with authenticated encryption and SDK-only modules (no `aes-js`).

## 2026-11-07: Money in minor units, custom formatter

**Decision**: Integer paise everywhere. A custom formatter does Indian grouping for INR (₹1,00,000), uses `−` for negatives, and shows decimals only when non-zero.
**Rationale**: No float drift, and output is the same on Hermes and Node (tests).

## 2026-11-07: Budget model specifics

- Budget periods are calendar months (Figma: "November 2026 · 1 – 30 NOV").
- "Last working day" = last Mon–Fri. Bank holidays are ignored.
- Custom date = day-of-month from the picked date, clamped to month length. No weekend shift.
- "Next salary" = first salary date on or after today (shows today on payday).
- Salary and the savings contribution are auto-recorded once per budget month (deterministic IDs, so syncing from several devices can't duplicate them).
- Changing the salary updates the current month's auto salary entry. Past months stay as they were.
- **No rollover** between months. Pending user decision.

## 2026-11-07: Light theme only for now

**Context**: Figma shows "Appearance: System", but there is no dark design.
**Decision**: `userInterfaceStyle: "light"`. The Appearance row shows "Light" and does nothing.
**Rationale**: Avoids inventing a palette. Pending user decision.

## 2026-11-07: Screens added to complete flows (not in Figma)

Savings goal step (user request). "Check your email" after sign-up when confirmation is on. "Choose a new password" (target of the reset link). Transactions list for "View all". Edit screens reuse the onboarding forms. All follow the existing patterns.

## 2026-11-07: Category & source lists

Expense categories: Food & groceries, Bills & utilities, Shopping, Travel (from Figma), plus Other (where uncategorized spend goes). Income sources: Salary, Freelance, Bonus, Refund, Gift, Other.

## 2026-11-07: Tooling

- No web target (stack is Android + iOS), so `react-dom` and `react-native-web` were dropped.
- ESLint pinned to 9.39.5 (Expo's lint plugins don't declare v10 support).
- No `packageManager`/corepack: Node ≥ 25 no longer bundles corepack. npm version noted in README.
- Figma REST is rate-limited on the Starter plan, so colors were sampled from the PNG exports.

## 2026-11-07: Note field on the Add Expense/Income sheet

**Context**: The Figma list shows titles like "Grocery Shopping" and "Restaurant", but the Add Expense sheet only has amount, date and category.
**Decision**: Added an optional "Note" field. The row title is the note, falling back to the category label. Icons follow the category.
**Rationale**: Without a note there's no way to produce the titles shown in the design.

## 2026-11-07: Calendar touch targets

**Decision**: Calendar rows are 40pt (the Figma's are 20pt), and chips get hitSlop to reach 44pt.
**Rationale**: 20pt rows can't be tapped reliably, so accessibility wins over a pixel match. The salary screen scrolls a little more as a result.

## 2026-11-07: react-dom stays installed

**Context**: Web support was dropped, but `expo-router` depends on Radix packages that peer on `react-dom`. npm pulled `react-dom@19.3.1`, which conflicts with `react@19.3.0`.
**Decision**: Pin `react-dom@19.3.0`. Also added an `overrides` entry and ran `npm dedupe` so `expo-constants` is installed once.

## 2026-11-07: Editor code actions

**Context**: `.vscode/settings.json` (from the Expo template) runs fixAll / organizeImports / sortMembers on save, and that reformatted files while they were being written.
**Decision**: Added `.prettierrc` (single quotes, 120 cols) to keep formatting stable. Kept the template's code actions.
**Note (2026-11-12)**: organizeImports also deletes an import that's unused when the file is saved. Add an import in the same edit as its first use.

## 2026-11-07: Sign-out with unsynced changes

**Decision**: Logout first tries a final sync. If rows are still unsynced, it warns that they'll be deleted from this phone and asks to confirm.
**Rationale**: Sign-out wipes local data for privacy, so silently losing offline edits isn't acceptable.

## 2026-11-12: Declare platforms in app.json

**Context**: With `react-dom` installed and no `expo.platforms`, Expo adds `web` to the default platform list. The dev server then served a web bundle that failed on the missing `react-native-web` (`issues/2026-11-12-web-bundle-react-native-web`).
**Decision**: Set `"platforms": ["ios", "android"]` in `app.json`. `app-config.test.ts` guards it.
**Rationale**: Keeps the "no web target" decision without uninstalling `react-dom`, which expo-router's Radix deps need. Adding web later means installing `react-native-web` and adding `"web"` here.

## 2026-11-12: Web is a target (supersedes "No web target" and "Declare platforms in app.json")

**Context**: The user tests in a browser before building an APK, and wants the app on Android, iOS and web.
**Decision**: Add `react-native-web@0.21.4`, list `web` in `app.json`, and give native-only modules web fallbacks (`*.web.ts` files or a platform check). Web session storage is `localStorage`.
**Rationale**: One codebase for all three. Browsers have no keychain, so web can't match the phone's encrypted session store. That's acceptable for a testing build; a public web deploy needs a CSP and a review first.

## 2026-11-12: Web details

- No COOP/COEP headers. Expo's dev server can't attach them to its SPA page, and Tally only uses expo-sqlite's async API, which works without `SharedArrayBuffer`. Rule: don't use the sync SQLite API.
- Google sign-in on web redirects the tab instead of using a popup: the popup would boot the app on `/auth/callback` too, and both windows would try to exchange the same code.
- Guards get an explicit `redirectTo` (`/welcome`, `/personal-details` or `/`). The default target was the `(auth)` group URL, which on web is "Nothing here".
- A second tab can't open the database (browser file lock). It shows "Tally is open in another tab" with a reload, rather than the misleading offline screen.
- Tailwind `darkMode: 'class'`: the app is light-only, and `media` throws in NativeWind's web runtime.

## 2026-11-29: The logo is the tally marks (concept A)

**Context**: Five mock directions in `LOGO/mocks/tally-logo-concepts.svg`. The user picked A, four strokes and a strike.
**Decision**: White marks on an ink (#171717) tile. A gap cut around the strike keeps it a separate stroke. iOS gets a one-layer Icon Composer file (`assets/tally.icon`, automatic gradient from ink); Android gets the mark at 66% of the adaptive canvas on an ink background, so it takes the same share of the visible icon as on iOS (62% of the width). The splash is the ink mark alone on the canvas colour. Masters live in `LOGO/`.
**Rationale**: It says the name, stays monochrome like the app, and one flat layer works in iOS dark, tinted and clear modes and in Android themed icons.
