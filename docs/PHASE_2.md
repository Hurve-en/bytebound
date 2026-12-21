# Phase 2 · Difficulty challenges

**Complete · December 21, 2026.** Open **Courses**, choose a subject and select a difficulty inside practice. Python and API Engineering use the topic picker and the same ten numbered buttons for lessons and challenges. **Resume topic** restores the last regular exercise and draft. **Run & check** or Ctrl/Command + Enter submits a challenge.

The 280 original exercises and two bosses keep their IDs. Each course adds 50 difficulty problems, ten per level. The [first ten](../src/labs/pilots.ts), [45 more Python problems](../src/labs/pythonPractice.ts) and [45 more API problems](../src/labs/apiPractice.ts) use the same Python runtime. API tasks simulate requests and data locally. Each problem gives two examples, a reference answer and an explanation.

[JavaScript has 200 problems and SQL has 180](CURRICULUM.md). **All** clears their difficulty filter. Existing IDs and drafts carry over. My Plan uses the new totals. Completing all 30 earlier problems leaves 170 JavaScript or 150 SQL problems.

The table shows one example per subject at each level.

| Difficulty | Python | API Engineering | First clear | After showing answer |
| --- | --- | --- | ---: | ---: |
| Easy | Task label | Read the result | 20 XP | 10 XP |
| Medium | Open tasks | Build a query | 40 XP | 20 XP |
| Hard | Latest change wins | Collect every page | 80 XP | 40 XP |
| Extreme | Dependency planner | Retry within budget | 160 XP | 80 XP |
| Nightmare | Merge offline task histories | Recover a lost response | 320 XP | 160 XP |

All 480 difficulty problems use [one scoring function](../src/labs/challenges.ts). Showing the answer once marks that problem guided across hiding, clearing, switching and reloading. Hints are free. Old completions retain credit without a retroactive payout. Failed checks and replays award zero. These awards increase lifetime XP only. Original track combos, quests and streaks remain separate. See [Phase 3](PHASE_3.md) for separate coin awards and daily parcels.

## Acceptance review · December 21, 2026

- Checked the structure of 760 problems and 280 core variants. Targeted review clarified ten prompts. Difficulty is an editorial estimate until learner timing data is available.
- Checked all 100 Python and API tasks in Pyodide with their reference answer, a wrapper using a different argument name and an incorrect return with feedback. The [JavaScript and SQL suite](../tests/unit/curriculum.test.ts) covers all 380 reference answers.
- [Grader regressions](../tests/unit/graderAlternatives.test.ts) cover [SQLite comments](https://sqlite.org/lang_comment.html), quoted punctuation and [JavaScript values that change during serialization](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify).
- Tested the linked Supabase project with disposable players in isolated Chromium profiles. An offline Python challenge synced once after reconnect and retry. A second profile restored the draft and XP after reload. An older upload was rejected and a second player could not read the first player's data. Removed the test accounts and verified cleanup of both tables. No migrations were applied.
- The [local database test](../tests/unit/cloud.test.ts) round-trips completions, guided status, drafts and XP across all four courses. Replays after restore pay zero.

## Verification

- [x] Local CI run passed the classifier check, 169 unit tests, TypeScript, production build and 66 browser tests across Chromium, Firefox and WebKit.
- [x] Checked course switching, difficulty selection, draft restoration, feedback and first-clear XP.
- [x] Verified a live backup and restore with synthetic progress. Phase 1 remains pending.

- [Challenge tests](../tests/e2e/challenges.spec.ts) cover offline pilots, mobile navigation and guided replay. [Lab tests](../tests/e2e/labs.spec.ts) exercise the original banks and one problem per new topic in each browser. [Curriculum tests](../tests/unit/curriculum.test.ts) run every reference through the production graders.
- [Python cases](../tests/unit/pilots.test.ts) check alternative solutions and plausible mistakes. [Expanded lab cases](../tests/unit/expandedLabs.test.ts) check sample rows, alternate data and result types. Local tests require Python 3 for these fixtures.
- Use the [verification guide](README.md#verify) before handing off. A confirmed save matters when testing reloads. Guest verification does not establish cloud sync.

## Design references

[Codewars ranks](https://docs.codewars.com/gamification/ranks/) informed the distinction between learner experience and problem difficulty. The five ratings are initial estimates pending learner feedback. Technical references include [Python URL encoding](https://docs.python.org/3/library/urllib.parse.html#urllib.parse.urlencode), [Python stream merging](https://docs.python.org/3/library/heapq.html#heapq.merge), [JavaScript Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) and [SQLite window functions](https://www.sqlite.org/windowfunctions.html).
