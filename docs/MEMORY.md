# Bytebound project memory

Keep this file for durable engineering decisions. Record the reason and the condition that would change the decision. Keep personal paths, credentials, session logs and player data out of this file.

## Documentation audit

- Setup assumed a template that was missing from the working tree. [Account setup](README.md#optional-hosting-and-accounts) now names both variables from the [cloud client](../src/cloud/client.ts). Recheck these names when changing configuration.
- A roadmap recommendation to add online interpretation remained after implementation. [Phase 1](PHASE_1.md) now separates available code, deployment requirements and historical measurements. Check the [request handler](../supabase/functions/interpret/index.ts) before describing the active mode. Local mocks cannot establish which version is deployed.
- Use the [evidence table](AGENTS.md#evidence-for-recurring-mistakes) to identify a regression check. Follow the linked test and inspect its assertions before expanding a coverage claim. Keep general workflow patterns in the separately distributed `AI_AGENT_PLAYBOOK.md`.

## Decisions to preserve

| Decision | Why it matters | Revisit when |
| --- | --- | --- |
| Keep [the portable edition](../quiz/Code-Practice-3.html) intact | Existing players may have browser saves tied to that file location. They can export there and import into the new app. | A tested replacement protects existing save access. |
| Exclude only the [portable bundle](../quiz/Code-Practice-3.html) from GitHub language statistics | Its embedded runtime dominates the byte count. The [Linguist override](../.gitattributes) preserves the file, its location and all active HTML. | If the portable path changes, run `git check-attr linguist-detectable -- index.html quiz/Code-Practice-3.html`. Expect unspecified for the app and unset for the bundle. |
| Use React and TypeScript with existing JavaScript modules | Existing gameplay, editor behavior, audio and effects survive incremental migration. Several controllers still use element IDs. | A feature has regression tests and can move behind typed interfaces. |
| Keep stable lesson IDs and an ordered compatibility map | Old saves still use numeric positions. Moving a question can silently attach progress to the wrong lesson. | A versioned migration covers both tracks, variants and reviews. |
| Pin the local Pyodide runtime | A matching loader, WASM binary and standard library support offline grading. | A candidate upgrade passes checker fixtures, worker restart and offline tests. |
| Keep practice local by default | Learners can start without a hosted account. Automatic attempt sync excludes code. | A new service has a clear user benefit, consent model and offline behavior. |
| Share pixel artwork across the game and reference | The brand, skyline and mascot should evolve together. The reference reads computed CSS tokens. | A new theme needs additional shared tokens or artwork. |

## Grading decisions

The variable, lambda and Task instance exercises previously embedded sample variable names in their checks. The revised Python topics 01, 12 and 13 keep IDs and check the stored type, behavior on a second input or instance attribute instead. Prefer explicit grading metadata over tests that look up the example’s private names. For public interfaces, state the required callable, class and attributes in the prompt.

Output-only checking would accept a quoted number where an integer is required. The [checker](../src/runner/checker.py) uses [Python syntax trees](https://docs.python.org/3/library/ast.html) and [execution namespaces](https://docs.python.org/3/library/functions.html#exec) to inspect learner bindings and keep checker metadata separate. The checker targets ordinary assignments and print calls. It cannot establish equivalence for every possible Python program. Keep the [browser regressions](../tests/e2e/game.spec.ts) for alternate spellings, wrong types and hardcoded answers when extending the catalog.

## Phase 3 handoff

A malformed parcel index could throw during save recovery because a refinement read a missing schedule entry. Guard the lookup and test both 0 and 8 in [wallet validation](../tests/unit/wallet.test.ts). Invalid imports should fail cleanly and local recovery should preserve the rest of the save.

An empty editor or a reset could erase a prior reveal before a first clear. Preserve that flag across clearing, navigation and temporary modes. Cover this with the [wallet tests](../tests/e2e/wallet.spec.ts). Verify a failed save leaves the original XP, completion, balance and receipt count, then retry and reload. An older backup replaces the wallet. Never sum two balances.

## Phase 2 handoff

Use [the challenge catalog](../src/labs/challenges.ts) for difficulty practice. Python and API challenges have string IDs, separate from the fixed numeric curriculum. Difficulty is part of practice. A separate catalog tab split the experience and five pilot problems left only one per tier. Keep a single course entry and test the tenth problem of each tier. Derive plan totals from the catalog. Exercise [reload, guided and replay behavior](../tests/e2e/challenges.spec.ts) before changing rewards.

Only celebrate challenge XP after the queued save succeeds. A stale tab must roll back its provisional completion and XP, leave the draft available and display a storage warning. See the two-tab test in [challenges.spec.ts](../tests/e2e/challenges.spec.ts).

A flat bank of 30 problems left most JavaScript and SQL skills uncovered. Use [the curriculum map](CURRICULUM.md), topic-level progress and real grader tests when growing a subject. New questions can change numeric display positions. Keep IDs stable, check that old saves reopen at the same problem, and never use the topic index as a reward identifier.

## Mistakes and regression guards

The chat and plan now share one recommendation calculation. Keep example answers with the corresponding lesson. Local follow-up memory expires on leaving chat and holds no transcript.


Use this table before editing. For a repeat failure, improve the existing guard and record why it missed the case.

| Observed mistake | Why it passed review | Prevention and evidence |
| --- | --- | --- |
| Returning to Python or API opened a regular topic after switching subjects | One global active course could not represent four saved positions | [Switch through all four courses and reload](../tests/e2e/challenges.spec.ts). Reset a challenge position only on explicit topic resume. |
| Valid SQL comments failed and missing JS values passed as null | SQL was inspected as raw text and JS results lost types during conversion | [Test quoted punctuation and nested missing values](../tests/unit/graderAlternatives.test.ts) before changing graders. |
| Challenge progress could be backed up without queuing its attempt | The lab passed no attempt metadata into the normal save | Check a signed-in offline challenge, reconnect, deduplicate its event and restore the backup using [Phase 2 verification](PHASE_2.md#verification). |
| Offline drafts could disappear on immediate reload | The editor still showed the previous save result while queuing a draft | Clear old success feedback on write and [wait for the current draft](../tests/e2e/mentor.spec.ts) before reload. |
| Reload restored an older schedule or lost a new plan in Chromium | The UI showed success before the queued [IndexedDB transaction](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/complete_event) committed. Local timing masked the race. | Wait for storage confirmation before showing My Plan. Test immediate reload after [edits and stale-tab rejection](../tests/e2e/coach.spec.ts) and [creation and deletion](../tests/e2e/mentor.spec.ts). Reload during a pending write can still interrupt it. |
| New placement workers lost Python after a first-visit disconnect | Offline restart covered a controlled page, while the fresh page still fetched its runtime | Cache the runtime asset promise and clone binaries into each sandbox. Exercise a pre-reload disconnect in [mentor tests](../tests/e2e/mentor.spec.ts). |
| An unrelated career mapped to AI engineering | A closest vector can look plausible outside the catalog | Require relevant context and separation from the second match. Include unrelated inputs in both [development](../tests/fixtures/mentor-goals.json) and [holdout](../tests/fixtures/mentor-holdout.json) samples. Keep confirmation mandatory. |
| The lab editor covered navigation and hid typed text | The Python overlay targeted every textarea | Reset positioning and text fill inside Byte Home. Check placement and both language editors visually and exercise their controls in [lab tests](../tests/e2e/labs.spec.ts). |
| Returning players missed planning | A fresh-save check bypassed Byte | Start on Byte every visit. Restore existing goals through My Plan and practice through Courses. |
| JavaScript and SQL looked like a separate app | Different graders led to separate menus and chat launched lessons | Use one picker and shared practice header. Verify that naming a language in chat stays in planning and that changing courses preserves drafts in [browser tests](../tests/e2e/mentor.spec.ts). |
| The last planning answer ended the conversation | A finished flag replaced the input with a review button | Keep the composer and review action independent. [Test](../tests/e2e/coach.spec.ts) coaching before save and edits after reload. |
| Inferred SQL appeared before prerequisites or explicit retry work | One named course unlocked every related course | Gate each inferred course separately. Preserve retry priority in mixed paths and test [language-only paths](../tests/unit/plan.test.ts). |
| Previous skills or negative preferences became goals | Matching a keyword ignored the surrounding clause | Filter exclusions and ask about ambiguous priorities. [Test](../tests/unit/understanding.test.ts) changes of intent and invalid durations. Rules still cover a limited set of phrases. |
| A practice question could accept 1.4 as 14 | Punctuation cleanup stripped internal decimal points | Strip trailing punctuation only. Check decimal counterexamples in [coach tests](../tests/unit/coach.test.ts). |
| The live project lacked both progress tables | Auth was healthy and PGlite applied the migration to its own temporary database | Inspect the linked project and preview pending migrations. Verify a real offline solve, restore, stale revision rejection and account isolation using the [Phase 0 checklist](PHASE_0.md). |
| An equivalent variable, lambda or instance name failed. | The reference name was embedded in validation. Checking only the supplied answer hid it. | Keep names flexible unless the prompt declares a public interface. Run the renamed-answer matrix in [game.spec.ts](../tests/e2e/game.spec.ts). |
| An unreachable print satisfied a variable task while an alias of print failed. | The initial fix searched every literal print call, including dead branches. | [Binding checks](../src/runner/bindings.py) use the observed print line and printer alias. Exercise both directions in the browser test. This is a limited check for ordinary submissions, not full data-flow verification. |
| Constant answers passed variations of parity and passing-score exercises. | The sample and follow-up sometimes expected the same value. A generic wrong-output test missed this. | Check the sample call and distinct outcomes for function, lambda and decorator exercises. [Catalog tests](../tests/unit/audit.test.ts) enforce distinct inputs and outcomes for both regular problems and variants, including bosses. |
| A Boolean task accepted integer zero. | [Python Boolean equality](https://docs.python.org/3/library/stdtypes.html#boolean-type-bool) allows integer comparisons. JSON also collapses integral floats. | Require typed comparisons for Boolean and structured results. Allow numeric equivalence only where declared. Test both a false integer flag and a correct floating-point zero. |
| A failed save replacement could displace the prior recovery copy. | The first fix checked revisions but still committed two separate writes. | Use one [Dexie transaction](https://dexie.org/docs/Dexie/Dexie.transaction()) for both IndexedDB records. [Storage tests](../tests/unit/core.test.ts) inject a second-write failure, confirm both records survive, then retry. The localStorage fallback only supports best-effort rollback. |
| Invalid dates and impossible achievement IDs survived import. | Date parsing normalized impossible dates, and one broad key pattern covered unrelated maps. | Round-trip calendar dates and check each map against its own bounds. Keep a valid leap day and the final valid IDs in [import tests](../tests/unit/audit.test.ts). |
| Replacing a selection at the editor limit failed. | The size calculation counted selected text that would be replaced. | Calculate length after replacement. Keep the Tab and Shift+Enter boundary test in [game.spec.ts](../tests/e2e/game.spec.ts). |

[Meet Byte](PHASE_1.md) keeps the recommendation graph local. The server can propose profile fields. Verified scope and placement stay separate from scoring. Keep the server model optional so guests can plan without a provider or credentials.

## Known limits

- Storage is scoped to the browser profile and origin. Different ports and hostnames can show different saves.
- A signed-in player must explicitly upload or restore a complete snapshot. Automatic event sync alone does not reconstruct progress on another device.
- The device calendar determines streak dates. Timezone changes can affect daily boundaries.
- The service worker belongs to production builds. Music is fetched on demand. A fresh development session does not prove offline support.
- The [Phase 0 live check](PHASE_0.md) covers one configured project. Run it again after changing projects, migrations or sync behavior.

## Reading order

Start with [README](README.md) for setup, [PRD](PRD.md) for product goals and [RULES](RULES.md) for behavior. Consult [DESIGN_SYSTEM](DESIGN_SYSTEM.md) for interface decisions and [AGENTS](AGENTS.md) for the working agreement. Update this record when a decision changes.

## Phase 1 coaching audit

- “Will this help me achieve my goal?” produced scheduling advice because “my goal” matched plan hints. The local classifier now handles doubts first. Check both routing directions in [fit tests](../tests/unit/fit.test.ts). A job-readiness phrasing fell below the threshold. Added career questions alongside background-job counterexamples and retrained. “Closer to my goal” scored highly but lacked a recognized cue. Added “closer” and a regression probe. Unseen phrasing can still miss.
- Numeric answers to code questions could reach scheduling. Active loop and indexing questions now check replies before collecting fields. Test a mistake followed by a correction. Other topics have a smaller set of guided responses.
- Firefox reported a 60 px offset when the page moved between two geometry reads. [Browser coverage](../tests/e2e/polish.spec.ts) measures both centers together at 375 and 1160 px with a tolerance below one pixel. This covers the send control.
- Repeated words slipped past the spam pattern. Shared validation and [mocked endpoint tests](../tests/unit/guard.test.mjs) cover repeats and unwanted requests. A local mock cannot verify deployed provider behavior.

## Reward and abuse prevention audit

- A correct replay could earn a base award and unlock bonuses because the caller marked completion before scoring and replay paths still accumulated quest credit. The [scoring function](../src/game/progression.js) now owns completion and reward eligibility. Keep activity separate from paid progress. [Tests](../tests/unit/rewards.test.ts) cover replay, recovery, alternate modes and restored data. Existing XP is preserved. Older saves have only a total prediction count, so previously predicted but unsolved items have no per-item history until the new version records it.
- A daily inference allowance could be spent in seconds. A [second migration](../supabase/migrations/202612190001_mentor_burst.sql) adds rolling limits under a shared lock. Validate changes with [database tests](../tests/unit/cloud.test.ts). Hosted deployment and concurrent load behavior require separate checks. Offline XP remains player-controlled and unsuitable for trusted competitive scoring.
- The modal reset native select appearance while the topic picker drew a separate SVG. Use one background chevron for native selects and inspect both themes at narrow and wide widths. The [browser test](../tests/e2e/replay.spec.ts) checks computed styles. Inspect rendered controls too.


## Phase 1 conversation review

Time units in a personal update could create schedule drafts. Broad plan keywords and a previous code topic also caused irrelevant answers. The [router](../src/mentor/dialogue.ts) now checks schedule intent, narrows plan questions and resolves explicit follow-ups. [Regression pairs](../tests/unit/reply.test.ts) cover reports, requests, ambiguous messages and unrelated questions. [Code tests](../tests/unit/codeHelp.test.ts) check unsupported languages, language changes and numerical answers. Keep the conversation usable when a new phrase misses. No test set proves unrestricted understanding.


## Phase handoff · December 20, 2026

The maintainer paused Phase 1 with Byte available for testing. Phase 2 has five difficulty tiers and 100 challenges across Python and API Engineering. Follow the [delivery checklist](PLANNED_FEATURES.md#5-delivery-checklist) for current status. Preserve first-clear scoring when adding difficulty.

## Home input and layout

The monitor, lampshade and front steps extend beyond their floor tiles. Keep sprite hit areas in sync with the artwork while retaining logical collision tiles. A disappearing status message used to shift the room during movement. Reserve space for two lines on small screens.

### Home motion and sleeping

The old 30 Hz gate discarded display callbacks and reset timing on each step. Repainting the entire garden also repeated thousands of drawing calls. Reuse the scenery and animate only moving details. The vertical bed needs a cropped, front-facing head above the quilt. Rotating the standing sprite puts the player across the mattress.

## Scenery and purchases

A scenery optimization removed the middle of the garden drawing between two similar loops. Inspect both the original and expanded exterior after refactoring. Keep purchases separate from the rolling reward history. A balance must account for purchases even after the original reward receipts expire.

### Home review · December 23

Starter artwork extends into neighboring floor tiles. When a placed piece covers that area, its tile takes priority. Undo restores positions while preserving the latest active state of pieces still placed. Replacing the shop with the room remounts the canvas and drops focus to the document. Refocus that canvas when its dialog is already open.

### Phase 5 handoff

Keep Phase 5 in review after merge until the [physical phone check](PHASE_5.md#december-23-review) is recorded. Live restore and browser checks passed. Emulated timing does not establish hardware performance.
