<div align="center">

<img src="../public/byte-192.png" alt="Byte, the Bytebound mascot" width="128" />

# Bytebound

### A pixel arcade for Python, API Engineering, JavaScript and SQL

Write code in your browser, get feedback and spend your earned coins furnishing a pixel cottage.

![React](https://img.shields.io/badge/React-142441?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5540CA?style=for-the-badge&logo=vite&logoColor=white)
![Pyodide](https://img.shields.io/badge/Pyodide-FFD256?style=for-the-badge&logo=python&logoColor=142441)
![Supabase](https://img.shields.io/badge/Supabase-142441?style=for-the-badge&logo=supabase&logoColor=65F3BC)

![Offline practice](https://img.shields.io/badge/Offline_Practice-006556?style=for-the-badge&logo=pwa&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-142441?style=for-the-badge&logo=vitest&logoColor=65F3BC)
![Playwright](https://img.shields.io/badge/Playwright-006556?style=for-the-badge)
[![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-213759?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/Hurve-en/bytebound/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/License-MIT-65F3BC?style=for-the-badge&labelColor=142441)](../LICENSE)

**In development** · 4 courses · 760 exercises · 2 boss challenges

[Screenshots](#screenshots) · [Quick start](#quick-start) · [Design system](DESIGN_SYSTEM.md) · [Product requirements](PRD.md) · [Game rules](RULES.md)

</div>

---

## Screenshots

[![Python practice with an editable Boolean exercise, a three-answer streak and a hidden solution](images/practice.png)](images/practice.png)

**From practice to home.** Solve a problem, collect coins and decorate your cottage. Your draft stays ready when you return.

[![Furnished cottage with Byte, a Firefly lamp and the doorway to the reading nook](images/upgraded.png)](images/upgraded.png)

Expand a section and select any screenshot to see it at full size. These examples use guest profiles.

<details>
<summary><strong>Meet Byte and plan your week</strong></summary>

| Meet Byte | My Plan |
| :--- | :--- |
| [![Opening conversation with Byte](images/byte.png)](images/byte.png) | [![Full-stack study plan with a task tracker project and 15-minute sessions](images/plan.png)](images/plan.png) |

<p align="center"><a href="images/mobile.png"><img src="images/mobile.png" width="260" alt="Byte presents a proposed study plan on a phone" /></a></p>

</details>

<details>
<summary><strong>Explore all four courses</strong></summary>

| Courses | Python challenge |
| :--- | :--- |
| [![Course picker with progress for all four tracks](images/courses.png)](images/courses.png) | [![Write a task label function with optional hints](images/challenge.png)](images/challenge.png) |

| API Engineering | JavaScript |
| :--- | :--- |
| [![Read an HTTP method from a simulated request](images/api.png)](images/api.png) | [![A passing function that doubles a score](images/javascript.png)](images/javascript.png) |

| SQL | Practice settings |
| :--- | :--- |
| [![Return ordered task titles from a SQLite table](images/sql.png)](images/sql.png) | [![Music, mascot, editor and typing effect controls](images/settings.png)](images/settings.png) |

</details>

<details>
<summary><strong>Track progress and collect rewards</strong></summary>

| Player profile | Wardrobe |
| :--- | :--- |
| [![Accuracy, first-try solves and unaided attempts](images/profile.png)](images/profile.png) | [![Avatar outfits and locked streak rewards](images/wardrobe.png)](images/wardrobe.png) |

| Wallet | Furniture shop |
| :--- | :--- |
| [![Daily parcel cycle and earned coin receipts](images/rewards.png)](images/rewards.png) | [![Preview the Firefly lamp before spending 40 coins](images/shop.png)](images/shop.png) |

</details>

<details>
<summary><strong>Customize the cottage and explore outside</strong></summary>

| Inventory | Reading nook |
| :--- | :--- |
| [![Move or store a lamp you already own](images/inventory.png)](images/inventory.png) | [![Preview a room expansion costing 300 coins](images/expansion.png)](images/expansion.png) |

| Starter cottage | Garden |
| :--- | :--- |
| [![Starter cottage before any purchases](images/home.png)](images/home.png) | [![Moonlit garden and updated cottage exterior](images/exterior.png)](images/exterior.png) |

</details>

## 🎮 How it plays

**Byte** opens first. Type your study goal and answer the follow-up questions. Choose **Review my plan** and confirm with **Save my plan**. Return through **My Plan** to see your next exercise or edit your goal. To practice immediately, open **Courses** and choose Python, API Engineering, JavaScript or SQL. Each entry shows your progress.

Keep talking before or after you save. Ask “What should I practice next?” or “Explain loops”, then say “yes” to try an example. Use **Show full reply** to skip the animation. **My Plan → Ask Byte** brings you back to the conversation. “Change to 20 minutes, 3 days a week” creates a draft. Choose **Save my plan** to apply the proposed schedule.

Ask “What is recursion?” during planning. Answer “yes” to try a question, then say “continue” to resume. Guided coaching works offline. Optional online answers require sign-in, opt-in and a configured server. See [Phase 1](PHASE_1.md) for privacy and setup.

Choose a topic and type a solution in the browser. Python runs on your device. API exercises simulate services so you can practice requests and responses without an API key.

| Track | Core topics | Exercises | Includes |
| --- | ---: | ---: | --- |
| Python | 16 | 210 | 50 challenges plus a separate boss |
| API Engineering | 12 | 170 | 50 challenges plus a separate boss |
| JavaScript | 20 | 200 | Language, browser simulations and algorithms |
| SQL | 18 | 180 | Relational queries, schema and transactions |

Open **Courses** and choose a subject. Challenges are part of practice. In Python and API Engineering, choose a difficulty above the topic picker to open ten challenges. **Resume topic** returns to the original problem. JavaScript and SQL filter by level within practice. Use the topic picker to choose a set of ten, then expand **Topic notes** for a short explanation. [Browse the curriculum](CURRICULUM.md). Use **Run & check** or Ctrl/Command + Enter. **Clear** resets the draft. [First clears](PHASE_2.md) award 20–320 XP. Showing the answer halves the award. Progress and drafts travel with an explicit backup. Daily streaks and the modes below apply to the original Python and API tracks.

- **Learn and Recall** — Try a problem before revealing the reference. Revisit it from a blank editor.
- **Debug and Predict** — Repair a broken program or predict its output.
- **Sprint and Boss** — Practice against a two-minute timer or combine several skills in a larger challenge.
- **Review and Random** — Revisit due exercises or mix up earlier work.

Open [Home](PHASE_4.md) for a break. Tap the floor or use WASD or the arrow keys to walk. Try watering the plant, putting Byte to bed or exploring the garden. Select **Resume coding** to return to your draft.

Choose **Home → Shop** to preview furniture and [unlock a reading nook](PHASE_5.md). Use Inventory to move or store purchased pieces.

Open the [wallet](PHASE_3.md) from the header to check your coins, receipts and next daily parcel. Your first successful coding submission each active day automatically earns a parcel, even on a replay. A skipped day pauses the seven-day cycle.

You can replay exercises as often as you like. Replays keep your practice history and daily streak active without awarding more exercise XP, advancing quests or increasing your combo. See [first-clear scoring](RULES.md#scoring) for predictions and bosses.

Track mastery and mistakes in your profile. Complete daily quests, climb the rank road and unlock outfits. Adjust music, typing effects, motion and dark mode in Settings.

**Choosing names** · Use your own variable names. For example, the first lesson accepts `learner = "Hurveen"` followed by `print(learner)`. When an exercise specifies a function, class or attribute that other code calls, keep that public name.

## Quick start

Use **Node.js 24** and npm. Install Python 3 for the challenge authoring tests. From a fresh checkout, run

```sh
git clone https://github.com/Hurve-en/bytebound.git
cd bytebound
npm ci
npm run dev
```

Open [Bytebound](http://localhost:5173/) or use the address Vite prints. The install script copies Pyodide 0.27.7 from the locked dependency. Guest play needs no account or environment file.

In Byte chat, Enter sends a message and Shift + Enter inserts a new line. In JavaScript and SQL, use Ctrl / Command + Enter to check code. The shortcuts below apply to the Python and API Engineering editor.

| Shortcut | Action |
| --- | --- |
| Enter | Check and advance by default |
| Shift + Enter | Insert a new line |
| Ctrl / Command + Enter | Check even when Enter inserts a line |
| Tab | Indent four spaces |
| Escape, then Tab | Leave the editor |

## 🎨 Design system

Open **Settings → Design system** or visit [the local reference](http://localhost:5173/design-system). Copy a theme color, compare typography and spacing, test feedback or pause motion. Examples leave player progress untouched.

<details>
<summary>Preview the desktop and phone layouts</summary>

[Desktop reference](images/design-system.png) · [Phone reference](images/design-system-mobile.png)

<img src="images/design-system.png" alt="Bytebound design system showing the color palette, type, spacing, controls and motion" width="760" />

</details>

## 📦 Offline play

For everyday offline play, run `npm run build` followed by `npm run preview -- --host 127.0.0.1`. Open [the production preview](http://127.0.0.1:4173/) online once and wait for **Offline practice ready**. The app caches the Python runtime and lesson files. Play each music track online to cache it. The development server uses a different port and does not install the offline worker.

## Bring your progress over

1. Open the original [portable game](../quiz/Code-Practice-3.html) in the same browser profile and location you used to play. Use Settings → Export progress. Keep this JSON file somewhere safe.
2. Open the new game and select **Import prior progress** or use Settings → Import progress. Select the JSON and check the counts before confirming replacement.
3. Check XP, streaks, drafts and outfits. Reload once. Settings also offers the most recent pre-import backup if you need to recover it.

Browser storage belongs to a particular address and browser profile. A hosted app cannot read a local file’s storage. Keep exports when moving between addresses, switching browsers or clearing site data. If a storage conflict appears, export the current tab before reloading. Use one active tab per profile.

## 📚 Project documentation

| Guide | Start here when you need to… |
| --- | --- |
| [Product requirements](PRD.md) | Understand the learning goals and acceptance checks |
| [Phase 0 verification](PHASE_0.md) | Review browser results and repeat live account checks |
| [Meet Byte](PHASE_1.md) · Pending | Set up optional online interpretation, check privacy and repeat the tests |
| [Phase 2](PHASE_2.md) | Explore practice modes, difficulty levels and exercise coverage |
| [Phase 3](PHASE_3.md) | Understand coins, receipts and daily parcels |
| [Phase 4](PHASE_4.md) | **Pending** · Explore the cottage, garden, controls and saved preferences |
| [Phase 5](PHASE_5.md) | Shop, inventory, layout controls and the reading nook |
| [Planned features](PLANNED_FEATURES.md) | Review challenge tiers, rewards, the pixel home and timed practice |
| [Design system](DESIGN_SYSTEM.md) | Build a screen with the shared tokens and artwork |
| [Rules](RULES.md) | Check scoring, streaks, reviews and data contracts |
| [Project memory](MEMORY.md) | Understand decisions, tradeoffs and current limits |
| [Agent guide](AGENTS.md) | Bytebound workflow, ownership and regression checks |

### Earlier editions

[Portable game guide](archive/Start-Here-3.md) · [Original guide](archive/Start-Here.md) · [Quiz plan](archive/Quiz-Plan.md) · [Migration plan](archive/Bytebound-Migration-Plan.md)

## Code map

GitHub’s language chart covers the active source. [The Linguist rule](../.gitattributes) excludes only the original single-file game, which bundles its runtime inside HTML. The portable edition remains playable at its original path.

- [src/mentor](../src/mentor/) owns onboarding, local intent parsing, the skill graph and placement. [interpret](../supabase/functions/interpret/) handles optional signed-in AI requests.

- `src/main.tsx`, `src/components` and `src/app` render the React interface and offline status. Shared pixel styling lives in `src/styles`.
- `src/app.js` coordinates gameplay. Existing JavaScript modules in `features`, `effects` and `game` preserve the game’s interactions. Typed rules and ranks live in `src/game`. Strict TypeScript checking currently covers TypeScript files.
- `content` holds one JSON file per topic, boss challenges and the legacy save order. Keep existing IDs and positions stable. Changes to exercise behavior should bump the topic version. Adding more topics requires extending the index map, track boundaries and completion checks. Run the catalog and grading tests after changes.
- [src/labs](../src/labs/) contains the JavaScript and SQLite catalog, sandboxed grading worker, exercise editor and validated save extension.
- `src/runner` contains the Pyodide client, opaque-origin frame, worker and Python checker. Only the current exercise and code are sent for grading. A four-second timeout restarts the worker.
- `src/storage` handles IndexedDB, legacy backups, conflict detection and the signed-in attempt queue. `src/cloud` holds optional account controls.

## Verify

With dependencies and Google Chrome installed, run the following from the repository root. Repeat the browser installation when Playwright changes.

```sh
npx playwright install firefox webkit
npm run verify
```

`npm run verify` checks that the trained weights match the labeled examples, then runs Vitest, strict type checks, the Vite production build and Playwright. The suite starts its own preview on port 4197. Local runs use Google Chrome, Firefox and WebKit. [CI](../.github/workflows/ci.yml) runs on pull requests, pushes to main and manual dispatch. Feature branches with open PRs run once per update. CI installs Chromium, Firefox and WebKit and runs up to three [Playwright workers](https://playwright.dev/docs/test-parallel). To reproduce locally, install the three browsers with `npx playwright install chromium firefox webkit` and run `CI=true npm run verify`. See the [Phase 0 record](PHASE_0.md) for separate live checks.

The grading suite checks reference answers, starters, renamed variables, hardcoded results and return types. The [audit tests](../tests/unit/audit.test.ts) check alternate outcomes and backup boundaries. See [past mistakes and their regression tests](MEMORY.md#mistakes-and-regression-guards) before changing the checker or saves. Database tests use temporary local PostgreSQL through PGlite.

## Optional hosting and accounts

For static hosting such as Cloudflare Pages, use Node 24, the repository root, build command `npm run build` after dependency installation, and output directory `dist`. Serve from the site root over HTTPS. Publish only the build output.

To enable accounts, apply [the SQL migration](../supabase/migrations/202612160001_progress.sql) once to a fresh Supabase project with email/password authentication. Configure the authentication site URL for your host. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the repository root’s `.env.local` and restart Vite or rebuild. Use the project URL and **publishable** key from the same project. Never put an admin or service-role key in frontend variables. Without both variables the game stays in guest mode.

Signed-in grading events queue locally and retry in batches. Each event has a unique ID, exercise ID, content version, variant, result and UTC timestamp. Database functions check the signed-in owner and reject stale backup revisions. Progress sync uses the database directly. Optional online coaching requires the separate [mentor setup](PHASE_1.md#deployment), including the quota and rolling limit migrations. A local build cannot update a hosted database.

Full progress moves between devices through explicit **Upload backup** and **Restore backup** actions. These backups include drafts, submitted code and any confirmed learning plan. Export both copies before resolving a conflict. XP snapshots never add together. The local player profile remains on the device after sign-out. Avoid sharing one browser profile between players. Daily streaks use the device calendar. Client-reported results are for personal practice.

## Third-party runtime

JavaScript uses [QuickJS via quickjs-emscripten](https://github.com/justjake/quickjs-emscripten) and SQL uses [SQLite via sql.js](https://github.com/sql-js/sql.js). The production service worker caches their bundled worker. Load the app online and reload once after offline readiness before disconnecting.

The game uses [Pyodide 0.27.7](https://github.com/pyodide/pyodide/tree/0.27.7) under [MPL 2.0](https://www.mozilla.org/MPL/2.0/) and the bundled [Python standard library](https://docs.python.org/3/license.html). The original single-file edition remains under `quiz/`. Earlier guides and plans are in the [documentation archive](archive/).

## License

Bytebound is distributed under the [MIT License](../LICENSE).

## Training Byte locally

Use Node 24 and `npm run train:byte` to rebuild the small goal-question classifier after changing its labels. Run `npm run verify` to check the weights and app. See [how Byte learns](PHASE_1.md#how-byte-learns-to-recognize-doubts) for the training files, limitations and a practice conversation.
