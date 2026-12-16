# Bytebound product requirements

**Audience** · Learners building fluency in Python and API engineering through short, repeatable exercises.

**Product goal** · A learner can open a browser, understand a task, type a solution, learn from the result and return later without losing work. A local guest can complete the core experience without an account.

## Learner journeys

| Need | Experience | Acceptance check |
| --- | --- | --- |
| Understand a problem | Choose a track and topic. Read the inputs, task and expected output. | A new learner can begin with the answer hidden and reveal it deliberately. |
| Get feedback | Submit code, compare output, correct mistakes and retry. | A failed check preserves the draft and explains a next step. A pass awards once and advances in Learn mode. |
| Practice from memory | Use Recall, Debug, Predict, Sprint, Boss, Review or Random. | Temporary practice preserves the regular draft and location on return. |
| Know what to study | Open the profile to inspect activity, mastery, missed questions, quests and rank progress. | The player can identify a weak area and revisit practice. |
| Personalize practice | Choose effects, audio, theme and wardrobe. | A player can practice silently. Locked cosmetics explain their unlock condition. |
| Resume work | Save locally, export a JSON backup and confirm before replacement. | Reload retains drafts and progress. An invalid backup leaves existing data intact. |
| Practice offline | Load the production app online once, then work without a connection. | After offline readiness, reload without a network and grade a solution. |
| Use a second device | Optionally sign in and transfer a snapshot. | A stale upload cannot overwrite newer progress. A second account cannot read the first account's data. |

## Current scope

The curriculum has 160 Python and 120 API exercises across 28 topics, plus one boss per track. API tasks use simulations. The design system is a companion page for contributors and an isolated place to preview feedback.

The default experience stores progress locally. When configured, Supabase supports accounts, signed-in attempt synchronization and deliberate backup transfers. Local practice remains usable when that service is unavailable.

## How to judge a release

- **Compatibility** — Run the production suite in Chromium, Firefox and WebKit. For cloud changes, repeat the [live sync checks](PHASE_0.md).

- **Correctness** — Run the checker fixtures for answers, starters and incorrect submissions, plus completion and promotion tests. Investigate every unexpected result.
- **Continuity** — Import a legacy save, solve an exercise, reload offline and compare the draft, totals and unlocked items.
- **Usability** — Complete an exercise with the keyboard and inspect the result at phone width, with audio off and reduced motion enabled.
- **Learning** — In usability sessions, ask a learner to explain a correction and solve a variation without revealing the answer. Count unaided solutions separately from guided passes. No analytics service is required for this check.

## Proposed features

The [feature roadmap](PLANNED_FEATURES.md) covers Byte’s goal chat, personalized paths, five difficulty tiers, daily rewards, a walkable home and a [pixel Pomodoro with per-problem speed records](PLANNED_FEATURES.md#6-pixel-pomodoro-and-personal-bests). These proposals are under review. Current scoring, saves and product scope remain unchanged.

## Boundaries and open decisions

The current release excludes live third-party API credentials, competitive score verification, public leaderboards and automatic merging of competing saves. Revisit cross-device day boundaries before introducing shared streaks. Define a migration for legacy numeric positions before expanding or reordering tracks.

Implementation details live in [RULES.md](RULES.md). The [README](README.md) covers setup and local verification.
