# Bytebound migration plan

**Decision** — Build one offline-first web app in TypeScript with React and Vite. Keep Python execution on the player’s device. Add Supabase for optional accounts and synchronization after the new app can replace the current game. Preserve the pixel artwork, keyboard behavior and original offline download throughout migration.

## What we have

I inspected commit `e76ed0a` in `/Users/hurveen/Documents/GitHub/bytebound`. The playable file is `quiz/Code-Practice-3.html`. Its SHA-256 is `38c03279bf538bf1188f87c1eadf888763d8b98cdd0847c6a3c71b24956d1a20`. I reproduced it byte for byte in memory from the earlier build inputs. The repository contains the game and guides, while those build inputs still live outside it.

| Part of the HTML | Approximate size before network compression | Migration decision |
|---|---:|---|
| Python worker with embedded runtime | 18.08 MB | Serve the pinned runtime as separate binary assets. Load once per release when needed. |
| Two embedded music tracks | 4.44 MB | Download the selected track on demand. Offer both for offline use. |
| Regular exercise data | 0.82 MB | Split by topic with stable IDs and versions. |
| Remaining code, UI and content | 0.18 MB | Split by responsibility and measure the new build. |
| **Total** | **23.52 MB** | Keep a downloadable legacy release as a fallback. |

These are file sizes. Actual network traffic and startup times need their own measurements. The game has 280 exercises across 28 topics, plus two boss challenges. It already runs Python in a worker, supports JSON backups, and uses browser storage. Those are useful foundations.

## Stack and ownership

| Layer | Choice | Responsibility |
|---|---|---|
| Build | TypeScript in strict mode, Vite, npm lockfile | One reproducible build. [Vite production builds](https://vite.dev/guide/build) |
| Interface | React, CSS Modules, shared CSS variables | Screens, controls and accessibility. Keep the existing pixel theme and migrate one screen at a time. [Incremental React adoption](https://react.dev/learn/add-react-to-an-existing-project) |
| Game rules | Plain TypeScript functions and a reducer | Own XP, unlocks, streaks, mastery and scheduling. No dependency on UI, dates from the system clock, or a database inside the rules. Supply the practice date explicitly. |
| Graphics and sound | Canvas 2D, CSS animations, Web Audio | Keep the existing sprite drawing, music and short effects. Render particles outside the React update cycle. |
| Coding | Existing textarea and syntax highlighting, Pyodide in a dedicated Web Worker | Keep Enter, Shift+Enter, Tab, caret effects and auto-advance. Pin the current Pyodide 0.27.7 assets for parity testing, then review upgrades separately. [Pyodide workers](https://pyodide.org/en/stable/usage/webworker.html) |
| Lessons | Versioned JSON plus a build-time validation schema | Add a topic without changing UI code. Keep Python checker fixtures and expected outputs beside the content. |
| Local saves | IndexedDB through Dexie, versioned JSON export/import | Store drafts, progress, revision history and pending sync events. Keep current backup compatibility. [Dexie](https://dexie.org/docs/Tutorial/Getting-started) |
| Offline delivery | Service worker with Workbox, hosted on Cloudflare Pages | Installable web app with explicit download status. Cache the interface and the Python runtime separately. [Workbox](https://developer.chrome.com/docs/workbox/modules/workbox-precaching) · [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) |
| Optional cloud | Supabase Auth, PostgreSQL, row-level security and database functions | Accounts, per-user saves and atomic sync. Use Edge Functions for privileged integrations only when needed. [Auth](https://supabase.com/docs/guides/auth) · [Row policies](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Database functions](https://supabase.com/docs/guides/database/functions) |
| Quality | Vitest, Python checker tests, Playwright and GitHub Actions | Verify rules, exercise results, UI behavior, offline support and upgrades on each pull request. [Vitest](https://vitest.dev/guide/) · [Playwright](https://playwright.dev/docs/browsers) · [GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions) |

## How one answer moves through the game

1. The editor sends a submission and exercise version to the runner. Keystrokes and particle effects stay local.
2. The worker returns a structured result. Match it to the current request so a delayed answer cannot grade the next exercise. Restore the current four-second timeout and restart behavior.
3. The game rules calculate the XP change, combo, badges, quest rewards and next review date once.
4. A local transaction records the attempt, updated progress and any pending sync event together. The interface animates the result and advances without waiting for a server. If saving fails, surface it and retain the draft.
5. For signed-in players, upload pending events in batches when connected. A retry must never award XP a second time.

## Suggested repository layout

Use one repository and one application package initially. These are proposed paths.

- `src/app/` — navigation, screens and application startup
- `src/features/` — editor, profile, wardrobe, rank road, quests, mastery and settings
- `src/game/` — progression rules, rewards, error categories and review scheduling
- `src/runner/` — worker messaging, runner lifecycle and Python checker
- `src/storage/` — local database, legacy imports, backups and optional synchronization
- `src/effects/` — pixel art, music, typing effects and celebrations
- `content/` — track manifests, topic files, fixtures and a permanent legacy ID map
- `public/` — versioned runtime assets, music and install icons
- `tests/` — unit, grading, migration and browser tests
- `supabase/migrations/` — schema and access policies once accounts are added

## Ordered migration and release gates

| Step | Work | Ready when |
|---|---|---|
| 0. Preserve the original | Tag the working commit. Recover source files, tests and asset license notices. Replace machine-specific test paths with project dependencies. Exclude personal backups, secrets and temporary files. | A fresh checkout can reproduce the baseline and run the grading suite. |
| 1. Separate delivery | Keep the current UI. Move Python, music and question data into independent versioned files, and build the game with Vite. | Music stays out of first load. The editor renders before Python is ready. All 1,236 existing grading checks pass in the web build. |
| 2. Protect progress | Freeze the legacy exercise ID map. Migrate saves into IndexedDB. Keep a reversible import and export workflow. | A fixture with drafts, XP, settings, ranks, wardrobe, errors and scheduled reviews survives import, reload and export. Importing twice cannot double rewards. |
| 3. Extract rules and migrate screens | Port pure game rules and build one complete React flow from typing to grading to rank update. Then migrate the other screens. | All modes, badges, sounds, keyboard controls, streaks, effects and mobile layouts match the original behavior. |
| 4. Prove offline play | Publish an HTTPS preview. Add offline download, cache versioning and a safe update prompt. | On a fresh browser profile, finish setup, close the tab, disable the network, reopen and complete both tracks’ sample exercises. Test interrupted downloads, low storage and an update with a draft open. |
| 5. Add accounts if needed | Add optional sign-in and private cloud sync. Retain guest play. | Two devices can work offline and reconnect in either order without losing drafts or doubling points. One account cannot read another’s private data. |
| 6. Expand based on usage | Add new tracks, classes, verified competition, AI hints or multiplayer as separate product decisions. | Each new capability has a performance test, privacy boundary, cost estimate and rollback procedure. |

## Details that matter for Bytebound

**Save migration.** The old app uses numeric indices and a hardcoded track boundary at 160. Map every old index to an immutable ID before reordering anything. Keep exercise ID, variant and content version separate. Preserve old totals as a baseline rather than inventing attempt history. Never silently overwrite an existing profile. A hosted app cannot automatically read the prior local file’s save, and moving the HTML file can affect access. Keep the original file and browser profile until an exported JSON backup has been checked in the new app. [MDN on file storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

**Offline delivery.** Show “Ready offline” only after verifying the required app, exercise, worker, WASM and standard library assets. Include the large runtime explicitly in the cache plan. Keep matched versions together, save drafts before updating and avoid forcing a reload during practice. Browser storage can be cleared or evicted, so retain manual backups. A first launch with no internet still needs the portable edition. [Service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) · [Persistent storage](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist) · [Update prompts](https://vite-pwa-org.netlify.app/guide/prompt-for-update.html)

**Trust boundary.** A Web Worker helps keep the editor responsive. It can still access browser APIs. Before connecting accounts, isolate execution from the authenticated app on a separate, unprivileged origin. Restrict its network access and validate the messages exchanged. Test the isolated runner’s offline behavior on the intended browsers as an early prototype. Never give submitted code secrets, account credentials or privileged database access. Keep API exercises simulated. [Worker capabilities](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) · [Origin separation](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy)

**Sync.** Start with profiles, attempts, progress summaries, daily activity and unlocks. Give each attempt a unique ID and use a database uniqueness constraint per account. Define one practice timezone per profile, store UTC timestamps, and test midnight and cross-device conflicts. Do not add together two complete XP snapshots. Keep competing draft copies until the player chooses. Keep source code local by default. Use per-user access tests and avoid sending code or API keys to analytics.

**Fair competition.** Offline results are appropriate for personal progress. Treat imported or client-reported XP as unverified for any prize-bearing competition. If leaderboards become important, use a separate verified mode with isolated server grading and separate scores. Never run player Python in the ordinary application server.

## Why this stack can grow

Static hosting handles game downloads. Players supply the compute for ordinary grading. Most UI actions generate zero server requests. Account sync is the first shared backend workload. Measure time to editor, time to Python readiness, typing latency, grading failures, failed saves, sync backlog and monthly cost per active learner before adding infrastructure.

[Next.js static export](https://nextjs.org/docs/app/guides/static-exports) is viable if public lesson pages and search discovery become central. Vite is the simpler initial fit for this existing interactive client. A full game engine would add another rendering system for a game dominated by text input and menus. Revisit [Phaser](https://docs.phaser.io/phaser/getting-started/what-is-phaser) for a future playable world. Start with PostgreSQL for relational progress and reporting. Introduce a separate Python API only when a concrete server-side Python workload warrants operating it.

**First pull request** — Recover the reproducible source and automated tests. Keep gameplay and branding unchanged. The next pull request should split the assets. A successful migration is one where players can continue their existing streaks and the team can add one lesson without rebuilding the entire game by hand.

### Local recovery inventory

The verified build inputs are currently in `/Users/hurveen/Documents/Codex/2026-12-13/i-w/work`. Preserve them before cleaning the workspace.

- Entry point and template — `buildrank.py`, `rank.html`, `assemblerank.py`, `assembletyping.py`, `assembleprofile.py`
- Rules and grading — `night.js`, `learner.js`, `ranklogic.js`, `engine.js`, `checker.py`
- Content — `briefs.py`, `gamecontent.py`, `lessons.json`
- Runtime and audio — `pyodide.js`, `pyodide.asm.js`, `pyodide.asm.wasm`, `pyodide-lock.json`, `python_stdlib.zip`, `chill.m4a`, `boost.m4a`
- Useful test sources — `rankregression.cjs`, `rankqa.cjs`, `testRanks.cjs`, `checkRankAwards.py`, `arcadeqa.cjs`, `fxqa.cjs`, `profileqa.cjs`, `nightqa.cjs`. Some reference earlier build names, local browser paths and sample files. Adapt them in step 0.
