# Bytebound project memory

Keep this file for durable engineering decisions. Record the reason and the condition that would change the decision. Keep personal paths, credentials, session logs and player data out of this file.

## Decisions to preserve

| Decision | Why it matters | Revisit when |
| --- | --- | --- |
| Keep [the portable edition](../quiz/Code-Practice-3.html) intact | Existing players may have browser saves tied to that file location. They can export there and import into the new app. | A tested replacement protects existing save access. |
| Use React and TypeScript with existing JavaScript modules | Existing gameplay, editor behavior, audio and effects survive incremental migration. Several controllers still use element IDs. | A feature has regression tests and can move behind typed interfaces. |
| Keep stable lesson IDs and an ordered compatibility map | Old saves still use numeric positions. Moving a question can silently attach progress to the wrong lesson. | A versioned migration covers both tracks, variants and reviews. |
| Pin the local Pyodide runtime | A matching loader, WASM binary and standard library support offline grading. | A candidate upgrade passes checker fixtures, worker restart and offline tests. |
| Keep practice local by default | Learners can start without a hosted account. Automatic attempt sync excludes code. | A new service has a clear user benefit, consent model and offline behavior. |
| Share pixel artwork across the game and reference | The brand, skyline and mascot should evolve together. The reference reads computed CSS tokens. | A new theme needs additional shared tokens or artwork. |

## Grading decisions

The variable, lambda and Task instance exercises previously embedded sample variable names in their checks. The revised Python topics 01, 12 and 13 keep IDs and check the stored type, behavior on a second input or instance attribute instead. Prefer explicit grading metadata over tests that look up the example’s private names. For public interfaces, state the required callable, class and attributes in the prompt.

Output-only checking would accept a quoted number where an integer is required. The [checker](../src/runner/checker.py) uses [Python syntax trees](https://docs.python.org/3/library/ast.html) and [execution namespaces](https://docs.python.org/3/library/functions.html#exec) to inspect learner bindings and keep checker metadata separate. The checker targets ordinary assignments and print calls. It cannot establish equivalence for every possible Python program. Keep the [browser regressions](../tests/e2e/game.spec.ts) for alternate spellings, wrong types and hardcoded answers when extending the catalog.

## Mistakes and regression guards

Use this table before editing. For a repeat failure, improve the existing guard and record why it missed the case.

| Observed mistake | Why it passed review | Prevention and evidence |
| --- | --- | --- |
| The live project lacked both progress tables | Auth was healthy and PGlite applied the migration to its own temporary database | Inspect the linked project and preview pending migrations. Verify a real offline solve, restore, stale revision rejection and account isolation using the [Phase 0 checklist](PHASE_0.md). |
| An equivalent variable, lambda or instance name failed. | The reference name was embedded in validation. Checking only the supplied answer hid it. | Keep names flexible unless the prompt declares a public interface. Run the renamed-answer matrix in [game.spec.ts](../tests/e2e/game.spec.ts). |
| An unreachable print satisfied a variable task while an alias of print failed. | The initial fix searched every literal print call, including dead branches. | [Binding checks](../src/runner/bindings.py) use the observed print line and printer alias. Exercise both directions in the browser test. This is a limited check for ordinary submissions, not full data-flow verification. |
| Constant answers passed variations of parity and passing-score exercises. | The sample and follow-up sometimes expected the same value. A generic wrong-output test missed this. | Check the sample call and distinct outcomes for function, lambda and decorator exercises. [Catalog tests](../tests/unit/audit.test.ts) enforce distinct inputs and outcomes for both regular problems and variants, including bosses. |
| A Boolean task accepted integer zero. | [Python Boolean equality](https://docs.python.org/3/library/stdtypes.html#boolean-type-bool) allows integer comparisons. JSON also collapses integral floats. | Require typed comparisons for Boolean and structured results. Allow numeric equivalence only where declared. Test both a false integer flag and a correct floating-point zero. |
| A failed save replacement could displace the prior recovery copy. | The first fix checked revisions but still committed two separate writes. | Use one [Dexie transaction](https://dexie.org/docs/Dexie/Dexie.transaction()) for both IndexedDB records. [Storage tests](../tests/unit/core.test.ts) inject a second-write failure, confirm both records survive, then retry. The localStorage fallback only supports best-effort rollback. |
| Invalid dates and impossible achievement IDs survived import. | Date parsing normalized impossible dates, and one broad key pattern covered unrelated maps. | Round-trip calendar dates and check each map against its own bounds. Keep a valid leap day and the final valid IDs in [import tests](../tests/unit/audit.test.ts). |
| Replacing a selection at the editor limit failed. | The size calculation counted selected text that would be replaced. | Calculate length after replacement. Keep the Tab and Shift+Enter boundary test in [game.spec.ts](../tests/e2e/game.spec.ts). |

## Known limits

- Storage is scoped to the browser profile and origin. Different ports and hostnames can show different saves.
- A signed-in player must explicitly upload or restore a complete snapshot. Automatic event sync alone does not reconstruct progress on another device.
- The device calendar determines streak dates. Timezone changes can affect daily boundaries.
- The service worker belongs to production builds. Music is fetched on demand. A fresh development session does not prove offline support.
- The [Phase 0 live check](PHASE_0.md) covers one configured project. Run it again after changing projects, migrations or sync behavior.

## Reading order

Start with [README](README.md) for setup, [PRD](PRD.md) for product goals and [RULES](RULES.md) for behavior. Consult [DESIGN_SYSTEM](DESIGN_SYSTEM.md) for interface decisions and [AGENTS](AGENTS.md) for the working agreement. Update this record when a decision changes.
