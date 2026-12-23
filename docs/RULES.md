# Bytebound rules

These are the game and data contracts to preserve when changing features. See [AGENTS.md](AGENTS.md) for contributor workflow.

## Meet Byte

- Start on Byte. Show one current reply in a live speech bubble. Keep the learner’s text out of the transcript. Chat organizes goals. Launch practice from Courses or a confirmed My Plan. Use the same header across all subjects. Preserve saved plans until explicit confirmation or deletion.
- Keep the input available after the last answer. Support follow-ups before and after saving. Topic memory is session-only. An unconfirmed draft is discarded on leaving the conversation. Review, coaching examples and generated responses cannot change XP or mark exercises solved.
- Derive coaching and My Plan from the same ordered exercise rows. Show solved totals independently of placement, self-reported skills and the next recommended retry. A requested language never unlocks all inferred languages.
- Local replies work without an account. The [interpreter](../src/mentor/interpret.ts) and [coach](../src/mentor/askCoach.ts) send only the field identifier and current text in the request body. Authentication headers identify the caller. The current text can include pasted code. Require explicit opt-in and an authenticated account. Reject unrecognized output fields. Never grant credit, infer completion or execute model output.
- Store a validated version 1 plan inside the version 2 save. Treat a missing plan as normal. Reject invalid imported plans. Ignore invalid local plans while preserving practice data. Save confirmed choices and placement outcomes only. Clearing a plan keeps earned progress and drafts.
- Recompute the path on open. Favor a topic with two unresolved errors, then a guided-only pass, then the earliest remaining prerequisite. Three distinct unaided passes can advance a topic. A due review can be offered after milestones. Self-reported familiarity and placement affect suggestions only.
- Run placement code through a separate sandbox with the existing four-second execution limit. A runtime failure offers retry or skip. No attempt events, grades, streak changes, points or saved code come from placement.

## Difficulty challenges, JavaScript and SQL

- Record [lab completion](../src/labs/Lab.tsx) and XP together. [Difficulty awards](../src/labs/challenges.ts) apply to 100 Python/API challenges and the 380 JavaScript/SQL problems. Award 20, 40, 80, 160 or 320 XP once, halved after revealing an answer. Prior completions, replays and failed checks earn zero. No legacy bonuses, combo, daily quest or streak changes apply to labs. Keep stable string IDs for each lab exercise under `labs`. Missing lab data means empty progress. Save drafts up to 5,000 characters, active language, per-language positions with a legacy last-exercise fallback and unique completions. Preserve legacy numeric positions and all existing game rewards.
- Execute JavaScript inside QuickJS. Require the stated function name, allow different parameter names and test multiple arguments. For read tasks, compare one query against multiple read-only SQLite fixtures, checking values and row order. Only designated write lessons accept database changes. Use fresh in-memory databases and compare resulting data, schema and constraint behavior. JavaScript browser exercises simulate a documented subset of the DOM, events, storage and Fetch without browser or network access. A worker timeout or runtime error never grants completion.
- The recommended course follows prerequisite evidence through Python functions. Offer JavaScript for full-stack practice and SQL for full-stack, backend, AI or data dashboard goals. Guided review and unresolved errors still take precedence. Explicit language requests can start directly with those subjects. Players can open any course immediately.

## Exercises and submissions

- Preserve the order of IDs in [the compatibility map](../content/legacy-v3.json). Positions 0–159 belong to Python and 160–279 to API Engineering. Each topic contains ten regular exercises. Variations share completion with their parent.
- Start regular attempts with the answer hidden. Revealing the answer marks that attempt as guided even if the player hides it again. Repeat solves award zero XP and each exercise counts once toward track completion.
- Grade the required output, data type, technique and behavior. Allow learner-selected variables, including assigned lambdas and instance names. Named functions, classes, methods and fields required by a caller must be stated in the task. An identical printed result alone does not prove the right type or behavior.
- For function, decorator and assigned lambda problems, check the sample and a contrasting result. A Boolean return must be a Boolean even when 0 or 1 compares equal. For tasks explicitly marked for numeric equivalence, allow equal integers and floats. Keep exact printed output requirements separate.
- Enter checks by default. Shift + Enter inserts a newline. Ctrl or Command + Enter checks with either setting. Keep a visible submit button. Tab inserts four spaces when they fit. At the 20,000-character limit, count selected text as replaceable. Escape then Tab leaves the editor.
- Accept one result for the active request. After four seconds, terminate the worker and restart it. Preserve the draft. A runner failure or timeout should never be graded as a learner mistake.
- Keep Predict separate from Python execution. It asks for printed output. API tasks use simulated services. Never pass real credentials into the runner.

## Scoring

The following rules cover the original 280 exercises, predictions and bosses. See [Phase 2](PHASE_2.md) for difficulty awards.

For Python and API Engineering, [progression](../src/game/progression.js) applies the following base awards in priority order.

| Pass | Base XP |
| --- | ---: |
| First boss clear per track | 250 |
| First correct prediction on an unsolved exercise | 5 |
| First code clear in Review | 15 |
| Previously completed code, repeat boss, repeated prediction or prediction on solved code | 0 |
| First regular pass, debugging or unaided | 20 |
| Other first regular pass | 10 |

[Eligibility](../src/game/progression.js) uses the exercise ID across modes and variations, the track for bosses and a separate ID record for predictions. Predict cannot complete the code problem. A replay preserves practice history, daily activity and recall scheduling. It cannot grow the combo, advance quests, grant bonuses or award XP. Incorrect attempts still reset the combo. When eligible, increment the combo before applying its [multiplier](../src/game/rules.ts). Use 1× initially, 1.2× at 3, 1.5× at 5, 2× at 10, 2.2× at 15 and 2.5× at 20. Round the multiplied base to the nearest integer. First boss clears keep the fixed 250 base.

On eligible clears only, add 10 XP for a hidden reference outside Predict and 10 XP for correcting a pending mistake. The hidden-reference bonus checks visibility at submission. The unaided record also checks whether the answer was viewed earlier. A first unaided regular pass at combo 1 earns 30 XP before topic or quest rewards.

A newly completed topic adds 50 XP and another 100 if none of its exercises has a recorded miss. Daily quests pay once per local day. Ten eligible clears award 50 XP, three memory solves award 75 and two corrections award 30.

## Wallet

Use the [Phase 3 payout table](PHASE_3.md). First-clear coins are fixed, halve with guidance and never multiply with a combo. A due unaided regular review pays 2 coins once per schedule. The first successful coding exercise each local day also triggers a separate parcel, even on a replay. Predict is excluded. Preserve the existing XP rules for the exercise itself. No retroactive credit. Replace balances when restoring a backup.

## Progression and review

- A graded mistake resets the combo. Daily streaks count active calendar days and allow one missed day per streak. A rest day does not increase the active-day count.
- Levels advance every 200 XP up to level 50. Derive the eight [ranks](../src/game/ranks.ts) from lifetime XP. Wardrobe thresholds use the best combo, so a later miss preserves unlocks.
- A missed regular exercise returns for review after one day. Due, unaided successes advance through the 1, 3 and 7 day schedule. Guided success resets the interval.
- Preserve the regular draft, variation and location when entering temporary practice. Demo interactions on `/design-system` must never affect gameplay.

## Saves and privacy

Validate imports before replacement, ask the player to confirm and archive the prior save. Reject malformed progress maps, impossible dates, duplicate daily quest claims and out-of-range progress IDs in incoming saves. Check the IndexedDB revision and commit the recovery copy and new save in one transaction before changing the active player state. Surface storage conflicts so players can export before reloading. Never silently combine XP totals.

For difficulty practice, queue the stable challenge ID and difficulty with the result in the same local transaction as progress. Signed-in attempt batches contain identifiers, variant, version, outcome and timestamp. Keep code out of these events. A full backup includes code and needs explicit upload. Scope rows to the authenticated owner, deduplicate attempt IDs and reject stale revisions. Check isolation with [the SQL tests](../tests/unit/cloud.test.ts).

When changing these rules, update the corresponding examples, tests and player-facing explanations in the same change.

## Chat boundaries

Check incoming text before planning or requesting remote help. Limit messages to 400 characters and remote coaching output to 420. Check requests with the [shared filter](../supabase/functions/_shared/guard.ts). Its patterns catch some credential and reward requests. Keep reward writes outside the tutor regardless of how input is classified. Apply authentication, request size checks and quotas on the server. Treat responses as display text. Chat cannot execute code, award XP or silently replace confirmed goals.


Honor explicit coding follow-ups without transferring a previous example to unrelated questions. If the language is unsupported, explain the available choices. Keep clarification context in the current conversation only. A learner saying they solved something cannot change course completion or XP.

## Home visits

Wait for grading and a successful save before entering. End a timed Sprint only after confirmation. Restore editor focus and selection on return. Home grants no XP, coins or parcels. Only confirmed [purchases](PHASE_5.md) spend coins. Save ownership, layout and balance together. Undo changes placement only. Preserve entrances and paths to every item. See [Phase 4](PHASE_4.md) for saved settings.
