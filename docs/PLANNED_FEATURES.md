# Bytebound planned features

[Phase 0 verification](PHASE_0.md) passed on December 16, 2026. [Phase 1](PHASE_1.md) implements guided onboarding, optional AI interpretation and a local learning path.

**Status** · Phase 1 is **pending**. [Phase 2](PHASE_2.md) is **complete**. [Phase 3](PHASE_3.md) is **complete**. [Phase 4](PHASE_4.md) is **pending**. [Phase 5](PHASE_5.md) is **in review**. Phase 1 review covers [conversation repair](PHASE_1.md#handling-unfamiliar-phrasing), speech chirps, goal questions, example follow-ups, chat guardrails, explicit schedule confirmation and the goal dashboard. See [Phase 1 checks](PHASE_1.md). Subsequent delivery items remain proposals. [Current behavior](RULES.md) remains authoritative. All prices, thresholds, sample dialogue and difficulty assignments below are design proposals for testing.

**The player promise** · Tell Byte what you want to build. Practice one useful skill at a time. Spend the coins you earn making a home that feels like yours.

| Player question | Feature | First useful result |
| --- | --- | --- |
| Where do I start? | [Meet Byte](#1-meet-byte) | A goal, a starting lesson and a reason |
| What should I try next? | [Difficulty](#2-five-difficulties) | A choice of challenges with visible rewards |
| What did I earn? | [Rewards](#3-coins-xp-and-daily-rewards) | A clear breakdown and a reachable purchase |
| Where can I unwind? | [Home](#4-a-home-for-the-player-and-byte) | A walkable furnished room, free from day one |
| How quickly am I improving? | [Pixel Pomodoro](#6-pixel-pomodoro-and-personal-bests) | A focus timer and a personal best for each problem |
| What should we build first? | [Delivery](#5-delivery-checklist) | One complete journey before expanding the catalog |

## 1. Meet Byte

The following examples are design references. See [the implemented behavior](PHASE_1.md) for current labels, skill coverage and AI availability.

### First visit

Open on a centered Byte with one message and one text field. Use the shared Courses picker for immediate practice. My Plan keeps the confirmed goal and next exercise visible on demand.

| Byte asks | Example answer | How the answer changes the plan |
| --- | --- | --- |
| “What would you love to build or become?” | “I want to be a full-stack engineer.” | Choose a career or project goal. Confirm ambiguous goals. |
| “What have you built so far?” | “I know HTML and CSS. I’m new to Python.” | Record experience separately per skill. Offer New, Some practice, Comfortable and Unsure. |
| “What should we build first?” | “A task tracker.” | Choose a concrete milestone and relevant examples. |
| “How much time usually fits?” | “15 minutes, four days a week.” | Suggest session length and weekly pace. Allow flexible schedules. |
| “Want three quick problems to find a starting point?” | “Yes.” | Offer an unranked placement check with no streak or wallet impact. |

Ask one question at a time. Skip information the player already supplied. If the learner gives a vague goal, offer two concrete interpretations and an edit field. Show a short editable summary before saving. Do not request age, private credentials, employer information or real project files.

### An example the player can act on

> **Byte** · You already know how to lay out a page. Let’s start with the data behind it. Today you’ll give a task a title, mark it complete and print its status. Later you’ll read tasks from a simulated API.
>
> **Today** · Variables & types → **Next** · Conditionals → **Milestone** · Return a list of open tasks.
>
> **Start practice** · **Change my level** · **See the whole path**

For a new Python learner, introduce lists, dictionaries, loops and functions before combining them in the milestone. Then use Requests & responses, JSON & Python, and Pagination & filtering. For a learner who already writes functions, check those prerequisites and offer the first relevant gap. If the goal is outside the catalog, say which parts Bytebound can cover.

**Available today** · Python, simulated API Engineering, [JavaScript and SQL practice](CURRICULUM.md). **Future full-stack path** · HTML/CSS, TypeScript, React, a backend framework, advanced databases, testing and deployment. Label upcoming courses honestly.

### Recommendation logic

- Model a goal as a set of skill prerequisites and milestones. Each lesson needs a stable ID, skill tags, prerequisites, estimated minutes, supported language, difficulty and publication state. Keep the legacy index map intact.
- Offer one prerequisite task, one application task and one transfer task. For the task tracker, ask the learner to store a title, filter completed tasks and interpret a JSON response. If the first task is unfamiliar, offer an easier replacement immediately.
- Recommend the earliest missing prerequisite. Treat a guided pass as a reason for a later unaided variation. Offer a harder challenge after three distinct unaided passes at the current difficulty. After two misses on the same skill, offer a smaller example or prerequisite. Never force a demotion.
- Explain the recommendation in one sentence and let the learner override it. Revisit after a milestone or a goal change. Changing plans never deletes completion, cosmetics or drafts.

### Two ways to build Byte

| Approach | Strength | Cost and limitation |
| --- | --- | --- |
| Scripted conversation with a local skill map | Predictable, easy to test, offline, no inference cost | Unusual goals need clarification menus |
| AI conversation backed by the same skill map | Flexible phrasing, follow-up questions and personalized explanations | Needs connectivity, a protected server endpoint, usage budget and a fallback |

**Current implementation** · [Phase 1](PHASE_1.md) combines local rules, a classifier for goal questions and optional server interpretation. Online tutoring depends on server configuration. The app validates suggestions and controls placement and scoring. Future changes must preserve local fallback, confirmation, editing and deletion. The examples above are design proposals.

Research basis · [Codecademy career paths](https://help.codecademy.com/hc/en-us/articles/360022552694-What-is-a-Career-Path) combine guided lessons and projects. [Khan Academy mastery challenges](https://support.khanacademy.org/hc/en-us/articles/360037127892-What-are-Mastery-Challenges-in-course-Mastery) revisit skills using prior progress. Byte’s questions and placement rules are original proposals.

## 2. Five difficulties

Difficulty describes the problem. Rank describes lifetime XP. A player can be comfortable with Python loops and still need Easy API problems. Keep Learn, Debug, Recall and the other modes separate from difficulty.

| Difficulty | What changes | Example effort | Base XP | Coins |
| --- | --- | ---: | ---: | ---: |
| Easy | One operation, explicit format, one idea | 2–5 min | 20 | 10 |
| Medium | Combine two skills and handle a boundary | 5–10 min | 40 | 20 |
| Hard | Design a function with several cases | 10–20 min | 80 | 40 |
| Extreme | Manage state, constrained resources or failures | 20–40 min | 160 | 80 |
| Nightmare | Preserve several guarantees across a multi-step system | 40–80 min | 320 | 160 |

These are untimed estimates for a first unaided clear. Aim for comparable earnings per minute across levels. An Easy learner should be able to furnish a room. Allow saving and resuming long problems. Keep the runner timeout separate from thinking time.

### Original pilot problem bank

One coherent project connects both tracks. The player is building the task tracker Byte recommended. These briefs open inside course practice alongside 90 additional Python and API challenges. The base XP and guided discounts are live locally. See [current coin rules](PHASE_3.md). Combining tier rewards with legacy combo bonuses remains a proposal.

| Level | Python machine problem | API Engineering machine problem |
| --- | --- | --- |
| Easy | **Task label** · Trim a title and prepend an unchecked box. Input `"  Read  "` gives `"[ ] Read"`. A blank title becomes `"[ ] Untitled"`. | **Read the result** · Return the title from a simulated 200 response. A body with title Read gives `"Read"`. A 404 gives `"Missing"`. |
| Medium | **Open tasks** · Return unfinished task IDs in input order. For 1 open, 2 done, 3 open, return `[1, 3]`. Empty input returns `[]`. | **Build a query** · Encode the filter `tag=UI design` and page 2 as `?tag=UI+design&page=2`. Reject page zero. Test a tag containing an ampersand. |
| Hard | **Latest change wins** · Group events by task ID, keeping the highest revision. Revision 3 done followed by revision 2 open stays done. On equal revisions the last input wins. Return IDs in ascending order. | **Collect every page** · Follow simulated next-page links, preserving the first occurrence of each ID. Pages `[1,2]` and `[2,3]` yield `[1,2,3]`. Report a repeated link instead of looping. |
| Extreme | **Dependency planner** · Return an order in which prerequisites come first. For A → C and B → C return A, B, C. Break ties alphabetically. Report cycles and unknown prerequisites separately. | **Retry within budget** · Use a virtual clock. A 429 with Retry-After 2 then a 200 gives two calls and two seconds of simulated waiting. Limit to three calls and five seconds of total waiting. Stop immediately on 400. |
| Nightmare | **Merge offline task histories** · Merge sorted device event streams by time, device and sequence. Apply identical event IDs once. A deleted task stays deleted until an explicit restore. Verify that replaying the same batch leaves the same state. | **Recover a lost response** · A simulated create succeeds but its response is lost. Retry with the same request key and payload. Return one task ID and one creation. Reject reuse with changed data. Resume after a simulated restart without duplicate writes. |

**Authoring standard** · Each prompt specifies the goal, supplied input, exact output, constraints, two worked examples, edge cases and a hint ladder. A complete author pack includes a reference solution, an alternative valid solution, a plausible wrong solution, deterministic checks, a repair explanation and a transfer variation. Use simulated services and virtual time. No internet, real tokens or actual sleeps.

**Two content approaches** · Five versions of the 280 Python and API exercises alone would produce 1,400 items before variations. JavaScript and SQL now include 200 and 180 exercises respectively. Start by rating existing exercises and adding original problems only where a skill lacks a useful progression. Pilot the ten briefs above. Add lessons for prerequisites such as dependency graphs before recommending them. Keep the existing two bosses separate during the pilot.

**Calibration** · Record first unaided success, active minutes, hint use and recurring mistakes per exercise during opt-in tests. Compare neighboring tiers within the same skill. If most failures come from misunderstood wording, rewrite the prompt before raising the rating. Split oversized Nightmare tasks into checkpoints if they exceed the editor or checker limits.

Research basis · [CS50 Python syllabus](https://cs50.harvard.edu/python/syllabus/) informs progression through functions, control flow, exceptions and testing. [Codewars ranks](https://docs.codewars.com/gamification/ranks/) illustrates graded programming challenges. Technical references for the examples include [Python stream merging](https://docs.python.org/3/library/heapq.html), [GitHub pagination](https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api), [MDN on 429](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429) and [AWS on idempotent retries](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/). The five tiers and payouts are Bytebound proposals.

## 3. Coins, XP and daily rewards

[Implemented scope](PHASE_3.md) covers earning, receipts and daily parcels. The estimates below include future shop purchases and potential XP changes.

**XP** records learning progress and determines level. **Coins** buy furniture and expansions. Show them side by side. Buying an item never costs a level. No paid currency, random draws, expiring furniture or missed-day debt in this proposal.

### What a solve pays

- Pilot the difficulty table on new, tagged regular problems first. Keep untagged content on [current scoring](RULES.md). Do not recalculate past XP or add two base awards for the same solution.
- On a first unaided clear, apply the existing combo multiplier to the new base XP, then add eligible hidden-answer, recovery, quest and topic bonuses once. Coin payouts stay fixed. Preview base amounts before starting and itemize bonuses afterward.
- On a guided first pass, grant half the tier base XP and half the coins. Transfer variations of a solved exercise award no additional XP. Rehiding the answer does not erase its use. A failed check costs nothing.
- Keep repeat practice available for zero XP. A due, unaided review can earn 20% of its tier coins once per scheduled review. Immediate replays pay no new coins. Preserve the current boss and Predict scoring until they have a separate balance review.
- Explain every transaction. For example, a first Easy clear from memory at combo 1 gives 20 base XP + 10 hidden-answer XP + 10 coins before other bonuses.

### The daily parcel

After the first successful coding exercise of a local day, Byte delivers a parcel automatically. Show it in the result and animate a matching envelope at Home. Opening the envelope replays the receipt. It cannot grant the reward again. Daily parcels are separate from existing daily quests.

| Active day | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Coins | 10 | 15 | 15 | 20 | 20 | 25 | 35 | 140 |
| XP | 5 | 5 | 10 | 10 | 10 | 15 | 15 | 70 |

Advance on active days only. Missing a day pauses the sequence. Day eight starts a new cycle. Keep a permanent preview of the next parcel. No countdown or penalty. Logging in alone never increases a coding rank.

**Pacing check** · Three new Easy problems per active day earn 30 coins. On day one, the parcel brings the total to 40, enough for the first lamp. Seven such days earn 210 + 140 = 350 coins. After buying the lamp, 310 remain, enough for the first expansion once the level requirement is met. If players repeat lessons more often, measure their actual time to purchase and adjust prices.

### What to borrow from the RPG references

[Sword x Staff’s launch announcement](https://swordxstaff.boltray.com/news/200) describes cosmetic rewards, events and offline progression. The [Ragnarok: Go store listing](https://play.google.com/store/apps/details?id=com.ggv.rogosea.aos) highlights pixel presentation, companions, offline growth and large welcome rewards. These sources describe features. They do not establish that any reward schedule improves learning.

Two options are passive login payouts or predictable rewards for practice. Choose practice rewards plus a free furnished home. Adapt the welcome gift, visible next unlock and companion reactions. Let a plant bloom or a lamp switch on while the player is away. Keep XP tied to learning. The seven-day table is an original proposal.

## 4. A home for the player and Byte

The [playable cottage and garden](PHASE_4.md) include the starter furniture, wardrobe avatar, Byte, three palettes and optional rain. The [first shop release](PHASE_5.md) covers four movable pieces and one expansion. The following sketches describe the design direction.

### The first visit

A **Home** button beside Profile opens a full-screen 2D room. Wait for any grading result and save the current draft, mode and position first. During a timed Sprint, offer to finish the round or return to it. Explain the choice before leaving.

The player arrives wearing their current outfit. Byte rolls a little stool toward the desk, then settles on a charging pad. The player can walk immediately. No required store tutorial. A **Resume coding** button returns directly to the saved task.

### Art direction and movement

Use an original top-down pixel cottage with a visible back wall, warm plank floor, deep navy outlines and golden pools of light. Repeat Bytebound's mint in the roof trim, keyboard lights and little antenna on the chimney. Use the existing avatar palette. Draw furniture on a 16px logical tile grid with crisp integer scaling where possible.

Starter layout, shown as an 8 × 6 floor plan. Each character is one tile.

```text
+--------+
|BB..DD.L|  B bed · D desk · L lamp
|BB..C...|  C chair
|..rrr..P|  r walkable rug · P plant
|..rrr...|
|S......T|  S shelf · T Byte's charging pad
|...E....|  E clear entrance
+--------+
```

- **Walk** with WASD, arrows or tap-to-walk. Press E, Space or the on-screen action to interact. Highlight the nearest object and show its verb. Keep inputs scoped to Home.
- **Decorate** by selecting a placed item or inventory thumbnail. Preview its footprint, rotate supported items, move, store, undo or cancel. Mark invalid placement with a symbol and reason. Keep doors and the return route reachable. Rugs allow walking, wall art uses wall slots and solid furniture blocks movement.
- **Shop** by room or collection. Preview an item in place before spending. Show size, behavior, price, balance after purchase and any unlock condition. Store owned pieces freely. Moving or storing never charges a second time.
- **Outside** switches to a matching exterior scene. Walk a short garden path, change the porch light and return through the door. Scope the first exterior to the house and yard. A neighborhood can wait.
- **Accessibility** includes a keyboard-operable furniture list, named actions, touch controls, reduced motion, independent ambience and an always-visible exit. The list must support decorating without precise dragging.

### Starter kit and interactive shop

The free starter kit includes every object in the layout, a window, a wall clock and a choice of three floor and wall palettes. The chair lets the avatar sit. The desk resumes practice. The lamp toggles light. Byte naps on the charging pad. All gameplay remains available without purchasing anything.

| Item | Look and footprint | Interaction | Coins |
| --- | --- | --- | ---: |
| Firefly lamp | 1×1 amber jar with mint sparks | Switch between warm, cool and off | 40 |
| Rain window | 2 wall slots, droplets on blue glass | Toggle rain ambience with a silent mode | 60 |
| Vinyl console | 2×1 walnut cabinet and spinning disc | Switch between the existing chill and boost tracks | 80 |
| Byte hammock | 2×1 striped fabric between tiny posts | Invite Byte to swing or nap | 90 |
| Outfit stand | 1×1 brass mannequin | Display a saved outfit using owned pieces | 120 |
| Memory aquarium | 3×1 dark glass with luminous pixel fish | Feed fish and select an earned topic-themed fish | 150 |
| Trophy shelf | 3 wall slots with gold brackets | Pin three earned badges and inspect their stories | 160 |
| Ember stove | 2×1 brick stove with a copper kettle | Light the fire and watch the kettle steam | 180 |
| Debug arcade | 2×1 purple cabinet with a blinking cursor | Play a short untimed pattern game with no payout | 250 |
| Observatory | 2×2 brass telescope and folding stool | Project completed topics as constellations on the wall | 400 |

Plan three coordinated collections. **Cabin** uses oak and amber, **Night Lab** uses navy and neon mint, and **Greenhouse** uses brass, plants and weathered glass. Give every premium item a distinct interaction or a clear visual purpose. Avoid chores, furniture decay and stat penalties for leaving.

### Expansion ladder

Require both the minimum level and the listed coins. Preview the interior, exterior and remaining balance together. Levels are permanent. Prices are incremental and each expansion requires the previous one.

| Stage | Level | Price | Interior gain | Visible exterior upgrade |
| --- | ---: | ---: | --- | --- |
| Starter cottage | 1 | Free | Furnished 8×6 studio | Small mint door, warm window, mailbox |
| Reading nook | 3 | 300 | Add a 4×4 side room | Bay window and a flower box |
| Workshop | 8 | 900 | Add a 6×5 project room | Wider roof, hanging sign and covered porch |
| Loft | 16 | 1,800 | Add an 8×5 upstairs room | Second story, dormer and lit upper window |
| Observatory house | 26 | 3,000 | Add a 6×6 rooftop studio | Glass dome, antenna and rooftop garden |

An expansion adds space without moving existing furniture. Keep a dedicated connection tile clear or prompt the player to relocate an obstructing object before charging. Derive exterior art from the purchased stage. Previewing or leveling up alone never upgrades the house.

**Feasibility** · All four upgrades cost 6,000 coins. If all 280 first clears paid only the Easy rate, the player would earn 2,800 from clears. Parcels, harder content and recurring due reviews must keep upgrades attainable after curriculum completion. Simulate beginner, mixed and review-only play before fixing prices. For example, five due Easy reviews per day plus parcels yield 210 coins in seven active days. At that pace the final expansion alone would take 100 active days. Treat this as a warning. Test a lower price of 1,200 coins (40 active days) before approving the final tier.

### Research and rendering choice

The [Stardew Valley farmhouse reference](https://stardewvalleywiki.com/Farmhouse) describes distinct rooms, flooring, wallpaper and purchased upgrades. The developer’s [1.5 notes](https://www.stardewvalley.net/stardew-valley-1-5-update-full-changelog/) describe renovations and movable beds. The [1.6 notes](https://www.stardewvalley.net/stardew-valley-1-6-update-full-changelog/) describe themed catalogs and dressable mannequins. Adopt those broad interaction ideas. Create Bytebound's own floor plans, silhouettes, sprites, animations, sounds and interface.

| Option | Why it fits | Tradeoff |
| --- | --- | --- |
| Canvas 2D room with React menus | Reuses existing drawing skills, small download, straightforward offline caching | The team owns collision, layering, focus and movement |
| Dedicated 2D engine loaded only at Home | Scene management, tile maps and animation tools for larger worlds | Adds a dependency, asset pipeline and lifecycle integration |

**Recommendation** · Start with Canvas 2D and accessible React controls for a single cottage. Load the scene only when Home opens and stop its animation loop on exit. Reassess an engine if multiple maps, moving characters or complex physics become necessary.

## 5. Delivery checklist

**Recommended first milestone** · A new player tells Byte they want to become a full-stack engineer, solves a recommended task, receives a receipt, walks into a free room, turns on a lamp and resumes the exact exercise. Build this small journey before committing to a large AI service or furniture catalog.

| Phase | Planned work | Ready for review when |
| --- | --- | --- |
| 0 | **Complete** · [Stability and verification](PHASE_0.md) | Baseline checks passed on December 16, 2026. |
| 1 | **Pending** · Goal chat, editable plan and placement | A beginner, an experienced learner and a guest who skips can all reach appropriate practice offline. Unsupported goals show honest gaps. |
| 2 | **Complete** · [In-practice challenges and expanded labs](PHASE_2.md) | 760 exercises across four courses. [Acceptance checks](PHASE_2.md#verification) passed on December 21, 2026. |
| 3 | **Complete** · [Coin wallet, receipt and daily parcel](PHASE_3.md) | Replaying the same result, reopening the app and retrying an interrupted save cannot award twice. A missed day preserves the parcel index. |
| 4 | **Pending** · [Starter room, avatar, Byte and exterior](PHASE_4.md) | The avatar can walk, sit, interact and return on keyboard and touch. The editor regains its draft and focus. |
| 5 | **In review** · [Shop, inventory and first expansion](PHASE_5.md) | Live restore, UI and regression checks passed. Physical phone performance remains open. |
| 6 | [ ] Further rooms, collections and expanded AI tutoring | Validate pacing, low-end device performance, privacy and service cost before expanding. Scripted onboarding still works offline. |
| 7 | [ ] Pixel Pomodoro and personal bests | A session can track several problems, show a fair comparison and preserve an unfinished draft. |

### Data and compatibility decisions before implementation

- Extend versioned saves with the confirmed plan, placements, reward history, coin balance, inventory, expansion stage, room placements and preferences. Old saves start with the furnished room, zero spendable coins and an optional onboarding invitation. Preserve XP, unlocked cosmetics, drafts and streaks.
- Use one durable reward ID per player and eligible event. Group a solve, XP, coins, daily claim and receipt in one transaction. Debit and grant ownership together. Reject insufficient funds, invalid placements and repeated purchases of unique upgrades.
- Use a selected practice timezone for daily boundaries with a unique claim per player and local date. Test midnight, missed days, timezone changes and restoring an older backup. Keep guest rewards local. Before supporting shared balances, define server reconciliation for offline events and competing purchases. Never sum imported wallet snapshots.
- Preserve the current four-second Python guard. Use small deterministic fixtures and virtual clocks. Verify the full existing grading suite, old save imports, offline restart and keyboard access before release.
- Keep this document as the proposal. Move approved requirements into [PRD](PRD.md), active scoring into [RULES](RULES.md), visual conventions into [DESIGN_SYSTEM](DESIGN_SYSTEM.md) and durable decisions into [MEMORY](MEMORY.md) as each feature ships.

### What to learn in the pilot

Ask learners to explain why Byte chose their next task, complete one unfamiliar variation, buy an item, find the next expansion cost and resume coding. Track how often they override placement, where they need hints, how long the first purchase takes and whether they can return without lost work. Use opt-in playtests first. Judge success by skill transfer, clarity and voluntary return. Time spent in the shop alone is a poor learning measure.

## 6. Pixel Pomodoro and personal bests

**Planned only** · Give the learner two separate clocks. One protects time to focus. The other measures how quickly they solve one specific problem. Both are optional. The existing two-minute Sprint remains a separate mode.

### Player experience

1. Select **Focus** from the practice screen. Choose a 25-minute focus block with a five-minute break, a custom interval or a single timed problem. Choose the track, concept and difficulty before starting.
2. Show a small pixel tomato beside Byte, a segmented mint countdown and a separate stopwatch beside the exercise title. Byte winds the clock at the start and waters a tiny tomato plant at the break. Keep the editor steady and offer silent, reduced-motion and hide-clock options.
3. Start a timed attempt with a fresh editor or the original debug starter. Reveal the prompt when the timer starts. Always show the problem title, language, course, concept and difficulty. Use “Unrated” until a difficulty is assigned. Language comes from the problem, so an API exercise can be labeled Python today and JavaScript in a future course.
4. Stop on the first accepted submission. Show elapsed time, previous best, improvement and a **Try again** button. Award a small pixel medal for a personal best. Keep XP and coins independent of speed.
5. At the break, offer a stretch, a visit to Home when available, or more time. Preserve unfinished work. A focus block ending never counts as a wrong answer.

**Example result card** · Illustrative data for a proposed challenge

| Problem | Language | Course | Concept | Difficulty | Time | Previous best |
| --- | --- | --- | --- | --- | ---: | ---: |
| Collect every page | Python | API Engineering | Pagination & filtering | Hard | 03:42 | 04:01 |

Byte says “You saved 19 seconds and handled every page.” The learner can open the solution notes or retry a variation.

### Fair timing and statistics

- Measure elapsed intervals using a monotonic clock. Start after the exercise and runtime are ready. Accumulate thinking and typing time through mistakes. Freeze only while the checker runs and resume after a failed check. Do not count machine startup, grading latency or reward animations.
- Focus time can be paused and resumed. Pausing a timed attempt, leaving the tab, reopening a saved draft, revealing the answer or entering Home marks that attempt as practice only. Let players finish it and keep their learning progress. Preserve a completed record if they leave after submitting a passing answer.
- Save one record per accepted attempt ID. Keep problem ID, title, version, variant, language, track, concept, difficulty at solve time, mode, elapsed milliseconds, date, attempts and assistance status. Store timing metadata separately from source code. Support offline saves and versioned backups. Old saves start with no speed records.
- In **Profile → Activity → Speed**, show the fastest unaided solve and problem name, last ten results, median time, focus minutes and completed blocks. Filter by language, concept and difficulty. Compare personal bests only within the same problem, variant, version, language, mode and difficulty. Ties retain the earliest record. Never compare guided practice against independent attempts.
- A countdown alone is simpler but cannot tell which exercise improved. Recommend a shared focus session with a fresh per-problem stopwatch. Keep both clocks independent of scoring and the Python execution timeout.

### Acceptance checklist

- [ ] A session containing three problems records three distinct solve times and one focus block.
- [ ] Failed attempts retain elapsed thinking time. Repeated submit events cannot award duplicate records.
- [ ] A slower solve preserves the previous best. A faster eligible solve replaces it and shows the correct difference.
- [ ] A pause, reference reveal or hidden tab keeps the attempt out of bests. An expired focus timer preserves the draft.
- [ ] Language, difficulty, concept and title survive restart and export/import. A new problem version starts a separate record.
- [ ] Mobile layout, keyboard controls, muted audio and reduced motion all work without hiding the task.

Research basis · [Francesco Cirillo’s Pomodoro Technique](https://www.faasafety.gov/files/events/SO/SO15/2024/SO15134204/Cirillo_--_Pomodoro_Technique.pdf) describes the focus and break rhythm. [MDN’s performance.now guide](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now) explains monotonic elapsed-time measurement. The per-problem eligibility rules are Bytebound proposals.
