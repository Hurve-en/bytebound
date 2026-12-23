# Working on Bytebound

## Communication

Start coding requests with a concise translation of the idea. State what the user should see and how it should work. Use technical terms when they clarify a constraint. Skip persona and experience claims. Proceed unless planning only was requested.

## How to use these instructions

Start here for repository rules. If supplied separately, use the portable `AI_AGENT_PLAYBOOK.md` for task briefs, delegation and verification patterns. The root `AGENTS.md` points to this file. Both sets of instructions guide decisions. Only implemented checks enforce behavior.

Read the [product requirements](PRD.md) for intended outcomes, [game rules](RULES.md) for contracts and [roadmap](PLANNED_FEATURES.md) for proposals. If a document and the app disagree, reproduce the behavior and identify the evidence for the intended result. Preserve the contract when fixing a bug. Correct stale instructions when implementation and intent agree. A roadmap entry alone does not authorize a feature.

## Parallel work and handoff

Use multiple agents on implementation work. Divide independent tasks by file ownership and agree on shared types first. Integrate centrally, then verify the combined changes. Leave commits, pushes and pull requests to the maintainer unless they explicitly request otherwise.

## Before editing

- Check `git status -sb`. Preserve existing edits, staged files, local configuration and the portable game. The maintainer handles commits and pull requests unless explicitly requested.
- Read [README](README.md) for setup, [past mistakes](MEMORY.md#mistakes-and-regression-guards) for prior decisions and [DESIGN_SYSTEM](DESIGN_SYSTEM.md) for UI changes.
- Use Node 24 and the existing npm lockfile. Run `npm ci` on a fresh checkout. Guest practice requires no secrets. Avoid printing `.env` or real user backups.

## Implementation planning

1. Before implementing, outline the steps and how you will verify the result.
2. Inspect the relevant code, tests and project constraints. Research the problem thoroughly online, prioritizing official documentation and primary sources. Link the sources that inform the decision.
3. Present two viable approaches that fit the request. Compare both against the same criteria, including maintainability, performance and compatibility with Bytebound. Recommend one, explain why and proceed unless the user requested planning only.

## Audit and learning loop

- For cloud changes, test locally first. For an authorized live check, verify the target project and migration status independently of Auth health. Follow the [live checklist](PHASE_0.md#live-sync-checklist) with disposable accounts and verify cleanup. A local pass cannot establish live behavior.

- When the maintainer states or corrects a recurring preference, update the relevant instruction here in that same change. Distinguish durable preferences from one-off requests. Consolidate duplicates and replace obsolete advice.
- For every audit, update this guide with the repeatable check learned and update project memory with confirmed mistakes. Record the symptom, root cause, fix, regression test and remaining limits. Keep unverified suspicions separate. Never record private account data or a real save.
- Start from the current working tree. Reproduce the report with a small example, capture expected and actual results and check sibling features, variations and edge cases. A repeat audit must challenge at least one earlier assumption with a new test.
- Compare two viable fixes, choose the smallest change that protects the intended behavior and add a regression test. Include a valid alternative that should pass and a plausible incorrect result that should fail. Verify the change in the environment where it runs.
- For grading, test alternate names, equal-looking values of different types, hardcoded answers, dead code, boundaries and variations. Check that the visible prompt explains every required interface or technique. For progress, test stale tabs, interrupted writes, invalid imports, recovery and reload. For rewards, check duplicate submissions and transitions between modes. Audit nearby copy and hidden bonus indicators alongside the award calculation. Before removing an unused symbol, check dynamic DOM lookups, side effects and test imports.
- Before handoff, run relevant checks and the full application suite for code changes. Re-read the diff against the original request, including any untracked files. Report confirmed findings in priority order, changes, test evidence, documents updated and remaining gaps. Avoid blanket claims of complete coverage.

## Mentor checks

- Verify plan creation, edits and deletion by reloading immediately after confirmed success. Exercise storage conflicts in two tabs. Clear stale save messages before waiting for draft persistence. A click starts a write and the success view must wait for it. Reproduce CI-specific failures with the CI browser and worker settings.

- Keep the study conversation open after goal capture, during review changes and after saving. Exercise an interrupted onboarding question, a follow-up, a proposed change abandoned before saving, and a reload. Verify the next exercise against My Plan. Compare changes from parallel audits before integrating.
- Run local checks between integrations and the full browser suite before handoff. The [CI workflow](../.github/workflows/ci.yml) also supports manual runs and supersedes older runs on the same ref. Keep model tests isolated from live credentials.

- Keep Byte, Courses and My Plan together in the shared header. A new grader belongs behind Courses. Never add a parallel launch screen or turn a goal into an automatic redirect. Check all course entries, keyboard dismissal, progress and saved drafts on desktop and mobile. Test offline correct and incorrect solutions for each runtime. Check the [delivery checklist](PLANNED_FEATURES.md#5-delivery-checklist) before starting phase work. Leave pending phases paused until the maintainer resumes them. Passing tests or merging a branch does not imply phase acceptance.
- For onboarding changes, repeat the [onboarding checks](PHASE_1.md#how-to-verify) with a new guest and an existing save. Include a signed-in test player when verifying account behavior in an authorized environment. Test a disconnect before the first reload. A worker that starts offline on a returning visit can still fail on a fresh page.
- For interpretation changes, evaluate off-topic and ambiguous inputs alongside supported goals. Include opt-out, rejected payloads and quota exhaustion. Report synthetic sample results separately from measured user outcomes. Keep live AI calls out of ordinary CI.
- Keep engineering documentation current during implementation. Prepare requested study notes separately after implementation when the maintainer asks.

## Clean code and refactoring

- Prefer concise, readable code with clear names and focused responsibilities. When editing existing code, simplify unnecessary complexity and remove duplication within the scope of the task.
- Aim for 100 lines or fewer per source file where practical. Split larger files when the responsibilities separate naturally. Preserve clarity and behavior over line count. Avoid compressed formatting and unnecessary abstractions just to meet the target.

## Where to work

| Task | Start here | Watch for |
| --- | --- | --- |
| Layout and navigation | `src/main.tsx`, `src/components/` | Existing IDs are consumed by `src/app.js`. |
| Visual language | `src/styles/game.css`, `src/DesignSystem.tsx` | Keep theme examples and shared artwork consistent. |
| Lessons and grading | `src/catalog.ts`, `content/`, `src/runner/` | Preserve stable IDs, variants and the runner boundary. |
| Rewards and scheduling | `src/game/`, `src/app.js` | Keep date inputs testable and avoid awarding twice. |
| Progress and accounts | `src/storage/`, `src/cloud/`, `supabase/migrations/` | Test old saves, offline behavior and account isolation. |

Use TypeScript for new application modules. Migrate existing JavaScript incrementally when changes justify it. Keep animations and audio outside the keystroke render path. Use scoped CSS for new screens. Never hand-edit `dist/`, `node_modules/` or generated `public/runtime/` files.

## Keep documentation current

Every change must include a documentation update in the same change set. Identify affected documents during planning and update each one before handoff, including for fixes and refactors.

- Update [README](README.md) for setup, commands and usage, [PRD](PRD.md) for product requirements, [RULES](RULES.md) for behavior and [DESIGN_SYSTEM](DESIGN_SYSTEM.md) for UI conventions.
- Record lasting technical decisions in [MEMORY](MEMORY.md) and workflow changes in [AGENTS](AGENTS.md). For internal changes, document the relevant implementation detail or verification step in the closest applicable guide.
- Check updated instructions, examples and links against the final changes. List the documents updated in the handoff. Keep unrelated sections and historical archives intact.

## Verification and handoff

1. For code changes, run `npm test` for rules, storage and SQL. Run `npm run typecheck` for TypeScript changes.
2. Run `npm run verify` before handing off application changes. It builds before running browser tests. Install Firefox and WebKit with `npx playwright install firefox webkit` alongside Google Chrome. Keep port 4197 free for the isolated production preview. Run all three engines, including the offline restart.
3. For UI work, check keyboard navigation, phone and desktop widths, dark mode and reduced motion. For docs-only changes, check local links and anchors, compare commands with [package scripts](../package.json) and verify claims against the linked implementation. No application run is needed unless the change affects runtime output.
4. Review the diff and untracked files. Report checks actually run, remaining limitations and any configuration the maintainer must supply. Keep credentials and generated artifacts out of Git.

## Curriculum changes

Before expanding a language, map missing skills and grader capabilities against primary learning references. Keep ten distinct problems per topic, stable exercise IDs, a topic note and deterministic alternatives or edge cases. Verify the full bank with the same graders used in the workers, and sample each topic in browsers. Label simulated APIs explicitly. Keep [curriculum coverage](CURRICULUM.md) and course totals in sync.

## Evidence for recurring mistakes

| Claim | Existing check | What still needs judgment |
| --- | --- | --- |
| Replays cannot grant more XP | [Scoring cases](../tests/unit/rewards.test.ts) and [browser retry](../tests/e2e/replay.spec.ts) | Check indirect rewards at quest thresholds, changed modes, variations and restored saves. |
| AI limits preserve the daily budget | [Database checks](../tests/unit/cloud.test.ts) | Check both scopes, expiry and rejected calls. Live concurrency needs separate verification. |
| Byte answers doubts without changing a plan | [Routing cases](../tests/unit/fit.test.ts) and [chat flow](../tests/e2e/polish.spec.ts) | Try unseen phrasing and a similar request that should change the schedule. |
| Unsupported goals can fall back safely | [Fallback tests](../tests/unit/mentor-fallback.test.ts) and [browser flow](../tests/e2e/mentor.spec.ts) | Check deployed matching separately. Keep evaluation samples out of training. |
| Chat rejects invalid requests before inference | [Mock endpoint checks](../tests/unit/guard.test.mjs) | Confirm live configuration separately. Filters have false positives and misses. |
| Placement works on the first offline visit after loading | [Onboarding browser tests](../tests/e2e/mentor.spec.ts) | Distinguish a first disconnect from a cached restart. |
| Grading and imports preserve expected outcomes | [Audit cases](../tests/unit/audit.test.ts) and [game flows](../tests/e2e/game.spec.ts) | Try a valid alternative and a wrong answer that looks right. |

For repeated mistakes, prefer one source of truth or a narrower API, then types or validation, then a static rule or behavior test as appropriate. Demonstrate the check catches the original failure. Link it here for recurring issues and record the cause in memory. A written reminder alone cannot prevent a regression.

## Reviewing Byte

Test the same natural question before onboarding, midway through planning and after saving. Pair each new intent with similar questions that should route elsewhere. Answer any question Byte asks and verify the next turn preserves the plan. When checking icon centering, read both rectangles in one browser evaluation so a banner cannot shift the page between samples.


Pair each positive routing example with a message sharing its keywords that should take another route. Compare “Change to 15 minutes” with “I solved it in 15 minutes”. Check the reply and the absence of a new draft. After an example try a topic switch, an unrelated request and a return to planning. See [routing cases](../tests/unit/reply.test.ts).

## Wallet changes

Exercise out-of-range parcel days through both import and local recovery. Check both the core Python flow and the shared challenge grader. Abort a reward write, retry, reload and inspect the receipt count. Test a missed day, local midnight, stale tabs and an answer reveal followed by clearing. Keep XP and wallet in the same saved snapshot. Never infer claim eligibility from the recent receipt list.

## Course navigation

Keep difficulty inside practice with one entry per course. Verify at least ten problems per tier for Python and API Engineering, draft restoration, first-clear XP and progress totals when expanding the catalog.

Test switching through all four courses and reloading before resuming a draft. Verify signed-in attempts and explicit backups separately. Include a valid annotated query and a nested non-JSON return value in grader regressions.

## Home regression checks

Check touch targets on the visible monitor, lampshade and steps as well as floor tiles. Check for canvas movement when status text changes at 320 × 600 and in landscape. Exercise offline return to a lab, editor selection, an active check and both Sprint decisions.

For Home rendering changes, run the [pose and scenery tests](../tests/unit/home-render.test.ts). Compare avatar paints per second and drawing work while walking in both scenes. Check reduced motion and approach the bed from both sides. Distinguish browser measurements from real-device performance.

## Shop changes

Test a canceled order, interrupted write, retry and reload. Check both doors, rotation, reachability and room transfer. Changes to catalog prices or IDs require a save migration. Inspect the full exterior after rendering changes, including the gable, porch and pond.

Test the center of a placed piece next to Byte, then toggle its light and undo the last move. Verify the light stays off. Exit Shop with both Escape and Back home, then move immediately with the keyboard. Record physical device results separately from emulation.
