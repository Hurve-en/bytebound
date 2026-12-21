# Phase 1 · Meet Byte (pending)

Development is paused pending maintainer review. Keep the current experience available while work moves to [Phase 2](PLANNED_FEATURES.md#2-five-difficulties). Passing checks or merging this work does not close Phase 1.

## Player flow

1. Every visit opens **Byte**. Type your goal to plan. **Courses** opens all four subjects directly. **My Plan** always opens your saved path or offers to start one. A new goal replaces the saved plan only after confirmation.
2. Type one reply at a time. Byte shows its latest message and asks for missing details. Type the name or number to prioritize multiple goals. Byte treats “no experience with Python” as a learning gap and accepts weekly schedules such as “four days a week”. Changes to your companion name and animation setting apply when you close Settings. JavaScript or SQL alone goes straight to scheduling. Choose **Review my plan** to check the draft, then **Save my plan**. Use **My Plan → Edit plan** to adjust it later.
3. Optionally try three Python problems on variables, loops and functions. Each accepts a solution or a skip. These checks help select a starting point. They do not award XP or establish course mastery.
4. Confirm the plan. The [skill graph](../src/mentor/path.ts) selects Python and simulated API exercises. [Course sequencing](../src/mentor/sequence.ts) brings JavaScript and SQL into relevant paths after prerequisites through functions. Reopen the plan to recompute it. A direct course launch is always available.
5. Delete a plan from the map to clear the active profile. Earlier exports, recovery snapshots and cloud backups retain the version they captured. Explicitly upload a fresh backup to update the cloud copy.

## Language practice

### Coaching after goal capture

Ask about the first exercise, schedule, progress or weak skills at any time after drafting a plan. [Plan hints](../src/mentor/planHints.ts) use the same local exercise sequence as the roadmap. **Ask Byte** reopens chat with the saved plan. A new goal or schedule can be reviewed before saving. Leaving chat discards unconfirmed changes. The roadmap counts solved exercises separately from familiarity or mastery.

[Local concept cards](../src/mentor/lessons.ts) cover 17 introductory topics. “Explain functions” followed by “yes” opens a short recall question. Feedback uses a limited set of expected answers and awards no points. The session keeps the active topic, pending exercise or clarification and a retry flag. Leaving chat discards this context.

For recognized programming questions that local coaching cannot answer, signed-in players can opt into the [read-only tutor](../supabase/functions/interpret/coach.ts). Deploy the updated interpret function with a server-side OPENAI_API_KEY to enable it. The existing authentication and quota checks apply. The tutor receives the current question only. Display responses as text, never code to execute. With no key, an older server, a timeout or quota exhaustion, guided help remains available. Local tests mock network requests. They do not verify live model accuracy.

### Design evidence

- [Google conversation design](https://developers.google.com/assistant/conversation-design/questions) informed one question per turn. [Microsoft HAX](https://www.microsoft.com/en-us/haxtoolkit/guideline/remember-recent-interactions/) informed topic memory so “yes” can refer to the previous example.
- [W3C motion guidance](https://www.w3.org/WAI/WCAG22/Techniques/css/C39) informs the reduced-motion path. The exact word delays are a product choice to evaluate with learners.
- [IES practice guidance](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf) informed the short retrieval questions. No learning outcomes have been measured in Bytebound.

### Direct practice

JavaScript has 200 exercises and SQL has 180. [Course recognition](../src/mentor/route.ts) records explicit requests in the draft. Requesting both creates a plan for both. Full-stack paths also include JavaScript and SQL. Backend, AI engineering and dashboard plans include SQL. Labs save progress independently and award [first-clear XP](PHASE_2.md) without affecting placement. [Browser tests](../tests/e2e/labs.spec.ts) check representative submissions and offline restore.

## Interpretation and privacy

| Mode | Availability | What happens |
| --- | --- | --- |
| Guided | Default, guest or offline | Local rules and a small trained classifier. No network request. |
| AI goal matching | Signed in and opted in | With no provider key, the function uses [Supabase GTE-small](https://supabase.com/docs/guides/ai/quickstarts/generate-text-embeddings) to compare goal text to six career examples. Other fields use local rules. |
| Structured extraction | Optional server configuration | With a provider secret, this replaces embedding matching. The function uses [GPT-4.1 mini](https://developers.openai.com/api/docs/models/gpt-4.1-mini) and [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs) for typed answers. This path was tested with a mock. |

Only the question identifier and current typed answer are included in the request body. Standard authentication headers identify the caller. The UI limits replies to 400 characters. Priority selection stays local. The app saves confirmed fields and check outcomes. Raw conversation, placement code and embeddings are excluded from the learner profile. Regular game backups still contain practice code. Providers have their own data policies.

The AI can propose fields. A strict schema, learner confirmation and a local prerequisite graph control the recommendation. The optional tutor answers programming questions. It cannot generate graded exercises or write to the plan. Unknown goals can use **Other**. A classification may be wrong. All fields remain editable.

## Deployment

These instructions describe the source in this checkout. The historical results below apply to the version tested on that date. Before claiming that a feature is live, check the deployed version and run an authorized test of that feature.

Local guided mode needs no credentials. For online features, configure accounts per [README](README.md#optional-hosting-and-accounts). Deployment changes a remote project. Run these steps only for an authorized deployment. Confirm the target, inspect the migration list and review the dry run before applying changes.

```sh
supabase db push --linked --dry-run
supabase db push --linked
supabase functions deploy interpret --use-api
```

Keep [JWT verification](https://supabase.com/docs/guides/functions/auth-headers) enabled. The [function](../supabase/functions/interpret/index.ts) verifies the user and requires a non-anonymous account. Only its server role can call the [quota function](../supabase/migrations/202612160002_mentor_quota.sql). The [rolling limit migration](../supabase/migrations/202612190001_mentor_burst.sql) follows the quota migration. After both apply, a rolling 60-second window allows four reservations per account and 20 per project. Daily caps remain 12 and 200 respectively. The shared row serializes reservations. A refusal consumes neither budget. Recent timestamps can span midnight. Inactive account rows from previous days are pruned after their rolling window expires on a later reservation. Failed provider calls can consume reservations.

The built-in embedding model requires no OpenAI key. For paid extraction, set a provider budget first and configure `OPENAI_API_KEY` through [server secrets](https://supabase.com/docs/guides/functions/secrets). Keep it out of Vite and client code. Removing that secret returns the server to embedding mode. Errors, timeouts, invalid fields and exhausted quotas fall back to guided replies.

These limits protect inference spending. They do not limit traffic to authentication, progress sync or the public endpoint before a reservation. [Database tests](../tests/unit/cloud.test.ts) run in PGlite. A live rollout requires a migration review and separate verification. See [OWASP resource consumption guidance](https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/).

## How to verify

- Run [the production checks](README.md#verify). [Browser tests](../tests/e2e/mentor.spec.ts) include a mobile viewport, reduced motion, a disconnect before the first reload, real Python placement, edit, delete, draft preservation and returning-player behavior. [Provider tests](../tests/unit/mentor-provider.test.mjs) mock the paid provider. CI does not contact an inference provider.
- For an authorized live check, repeat the [live account checklist](PHASE_0.md#live-sync-checklist). Open Settings, sign in and open Byte → AI options to enable AI. Try “I want to build neural networks and train models”. Confirm the suggested goal, back up and restore it in a fresh profile. Remove disposable users and their test quota rows. Check that unsigned requests fail.
- For a live embedding evaluation, confirm the response mode is `embedding`. Evaluate the [first set](../tests/fixtures/mentor-goals.json) and [holdout](../tests/fixtures/mentor-holdout.json) with separate signed-in test accounts. Send each input to `interpret` with field `goals`. Compare the first returned goal to the expected value. A null label requires abstention. Count service errors separately. Avoid tuning on the holdout.
- On December 16, 2026 the deployed embedding path matched 10/10 development examples and 10/10 holdout examples after adding an off-topic guard. This small synthetic check does not establish production accuracy, multilingual fluency or skill extraction accuracy. Live email delivery, a paid model call and physical device testing remain outside this run.

## How Byte learns to recognize doubts

Try “Is this app really gonna help me achieve my goal?” before planning and again after saving a full-stack goal. The first reply asks what you want to achieve. With a plan, Byte explains which skills you can practice, suggests a project outside the app and names your next exercise when available. Neither question changes the plan.

1. The [training set](../scripts/byte/goals.json) contains 96 hand-labeled examples, including nearby requests about planning and coding. It uses no collected chats.
2. [Feature extraction](../src/mentor/features.ts) normalizes common phrases and counts each word and adjacent word pair once. [Training](../scripts/byte/train.mjs) fits a binary logistic regression model. Run `npm run train:byte` with Node 24 after editing labels.
3. [Routing](../src/mentor/fit.ts) adds the learned weights. A raw score above 0.9 plus a relevant word triggers a contextual answer before generic plan hints. The score is not a probability. This small classifier has one job. It doesn't generate answers or retrain itself during chats.
4. Run `npm run verify` to check reproducible weights, [regression examples](../tests/fixtures/byte-fit.json), routing, the build and the browser flow. The 28 probes cover known variations. They cannot estimate accuracy for every learner.

### Try a short coding conversation

Ask “Show me a Python loop”, answer “5”, then ask “In JavaScript” and “Explain it line by line”. The [example library](../src/mentor/codeExamples.ts) contains 15 examples across Python, JavaScript, SQL and APIs. Byte checks selected loop and indexing answers and can flag a few common mistakes in pasted code. It does not execute chat input. Use the course editor for graded practice.

### Decisions and evidence

- A remote classifier could cover more phrasing but would add latency, cost and a network dependency. The local model keeps the most common interaction available offline. See [text features](https://scikit-learn.org/dev/modules/feature_extraction.html) and [evaluation practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices).
- Pair worked examples with a small question and feedback. Keep capability limits visible in replies. See [IES practice guide](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf#page=20) and [Microsoft conversation guidance](https://learn.microsoft.com/en-us/microsoft-cloud/dev/copilot/isv/ux-guidance).
- Use [shared filters](../supabase/functions/_shared/guard.ts) alongside server authentication, quotas, restricted output and read-only coaching. Pattern checks can miss misuse or reject legitimate input. See [OWASP guidance](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html). Keep chirps under player control following [Web Audio practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices).

## Handling unfamiliar phrasing

A learner can interrupt planning with a question and type “continue” to resume. Try “Ano ba ang Python?”, “What is recursion?”, “yes”, “zero”, then “continue”. Replies are in English. A few Filipino and mixed-language expressions and common misspellings have explicit support. This is limited language coverage.

- [Input normalization](../src/mentor/intent.ts) handles supported phrases. [Product help](../src/mentor/productHelp.ts) answers questions about access, certificates, XP and course availability. The [conversation router](../src/mentor/dialogue.ts) checks blocked input before answering or requesting optional help.
- [Clarification](../src/mentor/guide.ts) asks a narrower question when the route is unclear. [Short replies](../src/mentor/repair.ts) resolve against that question. If a second attempt fails, Byte gives sample requests. “I need help with Python” followed by “an example” uses the named language.
- [Lesson selection](../src/mentor/lessonReply.ts) favors a named concept over a general language definition. [Code references](../src/mentor/codeReferences.ts) handle explicit walkthroughs and switches. Unsupported requests can still be misunderstood. Try a specific topic or open Courses directly.
- [Plan advice](../src/mentor/planHints.ts) uses focused questions. “I solved it in 15 minutes” is a report. “Change to 15 minutes” proposes a draft that still needs confirmation. A chat report cannot change grades.

We considered sending unclear turns to a remote model by default. Local handling keeps common interactions available offline and avoids additional requests for known product questions. Optional coaching still needs sign-in, opt-in and a configured server. These changes update routing and teaching material. The goal classifier and provider model are unchanged.

### Evaluation and sources

Run `npx vitest run tests/unit/reply.test.ts tests/unit/codeHelp.test.ts` to check [learner messages](../tests/unit/reply.test.ts) and [code examples](../tests/unit/codeHelp.test.ts). Run `npm run verify` for the full build and [interrupted planning journey](../tests/e2e/clarify.spec.ts). Compare responses with an empty draft, an incomplete draft and a completed plan. Check for unintended edits as well as relevant wording. These curated cases measure regressions only.

- [CLINC150](https://aclanthology.org/D19-1131/) and [research on closely related out-of-scope examples](https://aclanthology.org/2024.lrec-main.674/) motivated pairs that share a misleading word such as “today” or “minutes”.
- [Google conversation repair](https://developers.google.com/assistant/conversation-design/errors) and [research on intent clarification](https://aclanthology.org/2024.findings-naacl.156/) informed the follow-up design. Byte uses simple rules here and makes no statistical confidence guarantee.
