# Bytebound product requirements

**Audience** · Learners building fluency in Python, API Engineering, JavaScript and SQL through short, repeatable exercises.

**Product goal** · A learner can open a browser, understand a task, type a solution, learn from the result and return later without losing work. A local guest can complete the core experience without an account.

## Learner journeys

| Need | Experience | Acceptance check |
| --- | --- | --- |
| Pick a starting point | Type a goal in Byte, browse Courses or revisit My Plan. | All three remain accessible across the app outside timed or busy states. Confirm an editable plan before saving. Placement preserves rewards. |
| Keep learning with Byte | Ask about the next exercise, a weak topic or an example before or after saving. | The composer remains available. Questions leave progress unchanged. A draft needs confirmation. Offline support, speech skip and reduced motion work without an account. |
| Understand a problem | Choose a track and topic. Read the inputs, task and expected output. | A new learner can begin with the answer hidden and reveal it deliberately. |
| Decorate Home | Preview [furniture or a reading nook](PHASE_5.md). | Confirm the price once. Move and store owned items freely. Keep all doors and interactions accessible. |
| Take a break | Open [Home](PHASE_4.md) and explore with the keyboard or touch. | Keep the current outfit, interact with Byte and return to the same draft. Confirm before ending a Sprint. |
| Earn rewards | Open the wallet in the header. | [Coin and parcel awards](PHASE_3.md) appear after a successful save. Inspecting a receipt never triggers another payment. |
| Get feedback | Submit code, compare output, correct mistakes and retry. | A failed check preserves the draft and explains a next step. In Python and API Engineering, award XP once per exercise across variations and practice modes. Keep replays useful for mastery and daily activity. Respect the auto-advance setting in Learn. Difficulty challenges, including JavaScript and SQL, award first-clear XP according to tier and answer use. |
| Practice from memory | In Python and API Engineering, use Recall, Debug, Predict, Sprint, Boss, Review or Random. | Temporary practice preserves the regular draft and location on return. |
| Know what to study | Open the profile to inspect activity, mastery, missed questions, quests and rank progress. | The player can identify a weak area and revisit practice. |
| Personalize practice | Choose effects, audio, theme and wardrobe. | A player can practice silently. Locked cosmetics explain their unlock condition. |
| Resume work | Save locally, export a JSON backup and confirm before replacement. | Reload retains drafts and progress. An invalid backup leaves existing data intact. |
| Practice offline | Load the production app online once, then work without a connection. | After offline readiness, reload without a network and grade a solution. |
| Use a second device | Optionally sign in and transfer a snapshot. | A stale upload cannot overwrite newer progress. A second account cannot read the first account's data. |

## Current scope

The curriculum has 160 Python and 120 simulated API exercises across 28 topics, plus one boss per original track. Python and API Engineering each add [50 challenges](PHASE_2.md) inside practice, with ten per level. JavaScript adds 200 problems and SQLite adds 180 across [38 topics](CURRICULUM.md). The full-page chat is the entry point for both new and returning players. The shared Courses picker opens each subject independently of onboarding. My Plan shows the saved goal, schedule and suggested next exercise.

The default experience stores progress locally. When configured, Supabase supports accounts, signed-in attempt synchronization and deliberate backup transfers. Local practice remains usable when that service is unavailable.

[Meet Byte](PHASE_1.md) offers structured conversation, optional signed-in goal interpretation and a prerequisite-based plan. The plan adapts when reopened. A player can override the suggested lesson, edit the plan or delete it while preserving gameplay. The initial assessment is a suggestion. It awards no mastery or completion.

## How to judge a release

- **Compatibility** — Run the production suite in Chromium, Firefox and WebKit. For cloud changes, repeat the [live sync checks](PHASE_0.md).

- **Correctness** — Run the checker fixtures for answers, starters and incorrect submissions, plus completion and promotion tests. Investigate every unexpected result.
- **Continuity** — Import a legacy save, solve an exercise, reload offline and compare the draft, totals and unlocked items.
- **Usability** — Complete an exercise with the keyboard and inspect the result at phone width, with audio off and reduced motion enabled.
- **Learning** — In usability sessions, ask a learner to explain a correction and solve a variation without revealing the answer. Count unaided solutions separately from guided passes. No analytics service is required for this check.

## Proposed features

Challenge tiers and daily rewards are available. The [walkable home](PHASE_4.md) is playable. Phase 4 remains pending for further improvements. The [roadmap](PLANNED_FEATURES.md) also covers home upgrades and timed practice.

## Boundaries and open decisions

The current release excludes player-provided third-party API credentials in coding exercises, competitive score verification, public leaderboards and automatic merging of competing saves. Revisit cross-device day boundaries before introducing shared streaks. Define a migration for legacy numeric positions before expanding or reordering tracks.

Implementation details live in [RULES.md](RULES.md). The [README](README.md) covers setup and local verification.

## Phase 1 coaching acceptance

Learners can ask whether Bytebound supports their goal without changing their plan. Replies describe the available practice and realistic next steps without promising employment. A learner can request a worked example, switch languages where supported and answer a follow-up without affecting progress.


When a learner interrupts planning, Byte can answer an introductory question and resume the pending field. A report about time spent should leave the schedule unchanged. A direct time change produces a reviewable draft. Clarifications should lead to a useful next turn.
