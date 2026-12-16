# Phase 0 verification

Passed on December 16, 2026. The local production build was tested against the configured Bytebound Supabase project. No frontend deployment was performed.

## Browser and database results

Run [the verification commands](README.md#verify) to repeat the automated checks. TypeScript and the production build passed. All nine unit and local database tests passed.

| Browser project | Result |
| --- | --- |
| Chromium using local Chrome | 5 of 5 passed |
| Firefox | 5 of 5 passed |
| WebKit | 5 of 5 passed |

Each engine ran the same production tests for grading, ranks, save import and export, offline restart, draft recovery, profile preferences, editor limits and design-system behavior. The grading suite includes 42 renamed answers. The [Playwright projects](../playwright.config.ts) start a dedicated preview on port 4197 so an existing preview cannot supply a stale build. [CI](../.github/workflows/ci.yml) installs all three [browser engines](https://playwright.dev/docs/browsers). This run was local. Physical phones and Safari were outside its scope.

## Live sync checklist

Auth was healthy while both game tables were missing. After confirming the target and reviewing the [dry run](https://supabase.com/docs/reference/cli/supabase-db-push), we applied the single pending [progress migration](../supabase/migrations/202612160001_progress.sql). It created the tables, ownership policies and sync functions.

Repeat these checks separately from CI after cloud changes. Each passed in Chrome.

1. Confirm the configured project, migration history and table availability. Preview pending migrations with `supabase db push --linked --dry-run` before making changes.
2. [Create two disposable confirmed users](https://supabase.com/docs/reference/javascript/auth-admin-createuser) with an authorized admin tool. Keep privileged credentials server-side. Use ordinary signed-in sessions for all player checks. This bypasses email delivery.
3. Sign in as A, go offline, solve a problem with a custom variable name and reconnect. Verify one saved attempt. Retry the same event ID and verify the count stays at one.
4. Upload a backup containing a synthetic draft. Restore it in another browser profile as A. Reload and verify the draft. Upload a newer revision there and verify the original profile's stale upload is rejected.
5. As B, query A's records in both `player_saves` and `attempts`. Expect zero visible rows. This tests live read isolation.
6. Even if a check fails, [delete the disposable users](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser) and verify both tables contain zero rows for their IDs. Both test users and their data were removed after this run.
