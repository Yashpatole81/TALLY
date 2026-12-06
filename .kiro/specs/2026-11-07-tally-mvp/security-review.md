# Security Review: Tally MVP

## Cycle 1: 2026-11-07

Reviewing: Groups 1–6 (after general review PASS)

### Verified controls

- **Authorization lives in the database**: RLS on `profiles`, `savings_goals`, `transactions`, and
  `storage.objects` (avatars). Every policy is scoped to `(select auth.uid())`. `anon` has no grants.
  `authenticated` has select/insert/update only (soft deletes).
- **No cross-user writes**: composite PKs `(user_id, id)` and a composite FK for `goal_id`, so a
  client-chosen ID can't collide with or reference another user's rows. Avatar paths must start
  with the owner's id (CHECK + storage policy).
- **Trigger functions** pinned `search_path = ''`. `security definer` only on `handle_new_user`, and
  RPC execute revoked.
- **Input limits enforced server-side**: CHECK constraints on amounts, lengths, enums, month
  format. Client zod schemas mirror them (UX only).
- **Secrets**: only the publishable key ships (`EXPO_PUBLIC_*`). `.env` is gitignored, and
  `.env.example` warns against the secret/service-role key.
- **Session at rest**: AES-256-GCM (authenticated). Key in Keychain/Keystore,
  `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. A tampered or orphaned ciphertext is discarded.
- **Auth flows**: PKCE for OAuth/email links, each code exchanged once. Link error text is never
  rendered (attacker-controlled). Password reset doesn't reveal whether an account exists.
- **Device**: `android.allowBackup: false`, SecureStore excluded from backups. Sign-out wipes the
  local DB, reminders, query cache, and the session, also offline (fixed in review cycle 1).
- **Untrusted rows**: server and disk rows pass through validating mappers. Invalid rows are
  dropped, and an owner check runs on pull as defense in depth.
- No logging of tokens or financial data. Error copy is generic.

### Critical

- None open.

### Warning

- None open.

### Suggestion

- [src/data/db.ts] Local SQLite (transactions) is unencrypted at rest, protected only by the app
  sandbox. Consider SQLCipher (`expo-sqlite` `useSQLCipher` plugin option + key in SecureStore)
  and/or an app lock (biometrics) for a finance app.
- [Supabase project] Enable _Leaked password protection_, set minimum password length 8, keep email
  confirmation **on**, and restrict Redirect URLs to `tally://auth/callback`, `tally://auth/reset`
  (plus the Expo Go URL only in development).
- [Google Sign-In] Google's branding guidelines expect the standard multicolor "G". The Figma uses
  a monochrome mark, which may matter for OAuth consent-screen verification.
- [Abuse] No per-user write quota (one user could insert many rows). Add a rate limit or row cap
  (e.g. an Edge Function or trigger) before public launch.
- Dev machine runs Node 25, which is EOL. Install Node 26 LTS (`.nvmrc`).

### Not verified (needs a configured Supabase project / device)

- RLS policies and grants executed against a live database (SQL reviewed, not run).
- OAuth redirect handling on real Android/iOS devices.

### Verdict: PASS

## Cycle 2: 2026-11-12

Reviewing: Group 9 (web support). Self-review in the session.

### Critical

- None.

### Warning

- None for local testing.

### Suggestion

- [src/lib/secure-session-storage.web.ts] Web keeps the Supabase session in `localStorage`. Any script
  on the origin can read it (XSS), unlike the phone's Keychain/Keystore-backed store. Tally loads no
  third-party scripts. Before deploying web publicly, add a strict CSP and re-review.
- [Supabase] Web email links return to `http://localhost:8081/auth/callback` and `/auth/reset`. Add
  them to Redirect URLs for development only. A production web origin needs its own HTTPS entries.
- [Web] The local database (OPFS) is unencrypted, same as on the phone. Logout clears it.
- [Web] Use `localhost`, not a LAN IP over plain HTTP: browsers disable `crypto.subtle` (used for
  the SHA-256 entry IDs) outside secure contexts.

### Checked

- No secrets added. Only the publishable key reaches the client; RLS unchanged.
- Guard change keeps the same access rules: every `redirectTo` target is a route the current state
  is allowed to see.
- The Google redirect URL comes from supabase-js (`signInWithOAuth`), not from user input.

### Verdict: PASS

## Cycle 3: 2026-11-29

Reviewing: Group 10 (logo). Self-review in the session.

### Critical

- None.

### Warning

- None.

### Suggestion

- None.

### Checked

- Only image assets, `app.json` icon paths and a decorative SVG component changed. No new
  dependencies, permissions, network calls or data access.
- `TallyMark` renders fixed shapes from constants; it takes no user input.

### Verdict: PASS
