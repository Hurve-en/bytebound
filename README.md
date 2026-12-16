# Bytebound

Practice Python and API Engineering through 280 exercises, two boss challenges and repeatable practice modes. Python runs locally in a sandboxed worker. API exercises use simulated services.

## Start here

Use Node.js 24 and npm. Run these commands at the repository root.

```sh
npm ci
npm run dev
```

Open the local address Vite prints. The install script copies Pyodide 0.27.7 from the locked dependency into the generated runtime folder. No cloud account is required.

For everyday offline play, run `npm run build` followed by `npm run preview -- --host 127.0.0.1`. Open [the production preview](http://127.0.0.1:4173/) online once and wait for **Offline practice ready**. The app caches the Python runtime and lesson files. Play each music track online to cache it. The development server uses a different port and does not install the offline worker.

## Bring your progress over

1. Open the original [portable game](quiz/Code-Practice-3.html) in the same browser profile and location you used to play. Use Settings → Export progress. Keep this JSON file somewhere safe.
2. Open the new game and select **Import prior progress** or use Settings → Import progress. Select the JSON and check the counts before confirming replacement.
3. Check XP, streaks, drafts and outfits. Reload once. Settings also offers the most recent pre-import backup if you need to recover it.

Browser storage belongs to a particular address and browser profile. A hosted app cannot read a local file’s storage. Keep exports when moving between addresses, switching browsers or clearing site data. If a storage conflict appears, export the current tab before reloading. Use one active tab per profile.

## Code map

- `src/main.tsx`, `src/components` and `src/app` render the React interface and offline status. Shared pixel styling lives in `src/styles`.
- `src/app.js` coordinates gameplay. Existing JavaScript modules in `features`, `effects` and `game` preserve the game’s interactions. Typed rules and ranks live in `src/game`. Strict TypeScript checking currently covers TypeScript files.
- `content` holds one JSON file per topic, boss challenges and the legacy save order. Keep existing IDs and positions stable. Changes to exercise behavior should bump the topic version. Adding more topics requires extending the index map, track boundaries and completion checks. Run the catalog and grading tests after changes.
- `src/runner` contains the Pyodide client, opaque-origin frame, worker and Python checker. Only the current exercise and code are sent for grading. A four-second timeout restarts the worker.
- `src/storage` handles IndexedDB, legacy backups, conflict detection and the signed-in attempt queue. `src/cloud` holds optional account controls.

## Verify

`npm run verify` runs Vitest, strict type checks, the Vite production build and Playwright. Local tests use Google Chrome. CI installs Playwright Chromium. Close any unrelated preview on port 4173 first. The grading suite checks reference answers, starters and wrong submissions. Database tests use temporary local PostgreSQL through PGlite.

## Optional hosting and accounts

For static hosting such as Cloudflare Pages, use Node 24, the repository root, build command `npm run build` after dependency installation, and output directory `dist`. Serve from the site root over HTTPS. Publish only the build output.

To enable accounts, apply [the SQL migration](supabase/migrations/202612160001_progress.sql) once to a fresh Supabase project with email/password authentication. Configure the authentication site URL for your host. Copy `.env.example` to `.env.local`, supply the project URL and **publishable** key, and restart Vite or rebuild. Never put an admin or service-role key in frontend variables. Without both variables the game stays in guest mode.

Signed-in grading events queue locally and retry in batches. Each event has a unique ID, exercise ID, content version, variant, result and UTC timestamp. Database functions check the signed-in owner and reject stale backup revisions. No privileged server key or Edge Function is required.

Full progress moves between devices through explicit **Upload backup** and **Restore backup** actions. These backups include drafts and submitted code. Export both copies before resolving a conflict. XP snapshots never add together. The local player profile remains on the device after sign-out. Avoid sharing one browser profile between players. Daily streaks use the device calendar. Client-reported results are for personal practice.

## Third-party runtime

The game uses [Pyodide 0.27.7](https://github.com/pyodide/pyodide/tree/0.27.7) under [MPL 2.0](https://www.mozilla.org/MPL/2.0/) and the bundled [Python standard library](https://docs.python.org/3/license.html). The original single-file edition and guides remain under `quiz/`.
