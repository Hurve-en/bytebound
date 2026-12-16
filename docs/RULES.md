# Bytebound rules

These are the game and data contracts to preserve when changing features. See [AGENTS.md](AGENTS.md) for contributor workflow.

## Exercises and submissions

- Preserve the order of IDs in [the compatibility map](../content/legacy-v3.json). Positions 0–159 belong to Python and 160–279 to API Engineering. Each topic contains ten regular exercises. Variations share completion with their parent.
- Start regular attempts with the answer hidden. Revealing the answer marks that attempt as guided even if the player hides it again. Repeats can earn points while each exercise counts once toward track completion.
- Grade the required output, data type, technique and behavior. Allow learner-selected variables, including assigned lambdas and instance names. Named functions, classes, methods and fields required by a caller must be stated in the task. An identical printed result alone does not prove the right type or behavior.
- For function, decorator and assigned lambda problems, check the sample and a contrasting result. A Boolean return must be a Boolean even when 0 or 1 compares equal. For tasks explicitly marked for numeric equivalence, allow equal integers and floats. Keep exact printed output requirements separate.
- Enter checks by default. Shift + Enter inserts a newline. Ctrl or Command + Enter checks with either setting. Keep a visible submit button. Tab inserts four spaces when they fit. At the 20,000-character limit, count selected text as replaceable. Escape then Tab leaves the editor.
- Accept one result for the active request. After four seconds, terminate the worker and restart it. Preserve the draft. A runner failure or timeout should never be graded as a learner mistake.
- Keep Predict separate from Python execution. It asks for printed output. API tasks use simulated services. Never pass real credentials into the runner.

## Scoring

[Progression](../src/game/progression.js) applies the following base awards in priority order.

| Pass | Base XP |
| --- | ---: |
| First boss clear per track | 250 |
| Repeat boss or Predict | 5 |
| Review | 15 |
| Previously completed regular exercise | 5 |
| First regular pass, debugging or unaided | 20 |
| Other first regular pass | 10 |

Increment the combo before applying its [multiplier](../src/game/rules.ts). Use 1× initially, 1.2× at 3, 1.5× at 5, 2× at 10, 2.2× at 15 and 2.5× at 20. Round the multiplied base to the nearest integer. First boss clears keep the fixed 250 base.

Add 10 XP for a hidden reference outside Predict and 10 XP for correcting a pending mistake. The hidden-reference bonus checks visibility at submission. The unaided record also checks whether the answer was viewed earlier. A first unaided regular pass at combo 1 earns 30 XP before topic or quest rewards.

A newly completed topic adds 50 XP and another 100 if none of its exercises has a recorded miss. Daily quests pay once per local day. Ten solves award 50 XP, three memory solves award 75 and two corrections award 30.

## Progression and review

- A graded mistake resets the combo. Daily streaks count active calendar days and allow one missed day per streak. A rest day does not increase the active-day count.
- Levels advance every 200 XP up to level 50. Derive the eight [ranks](../src/game/ranks.ts) from lifetime XP. Wardrobe thresholds use the best combo, so a later miss preserves unlocks.
- A missed regular exercise returns for review after one day. Due, unaided successes advance through the 1, 3 and 7 day schedule. Guided success resets the interval.
- Preserve the regular draft, variation and location when entering temporary practice. Demo interactions on `/design-system` must never affect gameplay.

## Saves and privacy

Validate imports before replacement, ask the player to confirm and archive the prior save. Reject malformed progress maps, impossible dates, duplicate daily quest claims and out-of-range progress IDs in incoming saves. Check the IndexedDB revision and commit the recovery copy and new save in one transaction before changing the active player state. Surface storage conflicts so players can export before reloading. Never silently combine XP totals.

Signed-in attempt batches contain identifiers, variant, version, outcome and timestamp. Keep code out of these events. A full backup includes code and needs explicit upload. Scope rows to the authenticated owner, deduplicate attempt IDs and reject stale revisions. Check isolation with [the SQL tests](../tests/unit/cloud.test.ts).

When changing these rules, update the corresponding examples, tests and player-facing explanations in the same change.
