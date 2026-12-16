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

## Known limits

- Storage is scoped to the browser profile and origin. Different ports and hostnames can show different saves.
- A signed-in player must explicitly upload or restore a complete snapshot. Automatic event sync alone does not reconstruct progress on another device.
- The device calendar determines streak dates. Timezone changes can affect daily boundaries.
- The service worker belongs to production builds. Music is fetched on demand. A fresh development session does not prove offline support.
- Local SQL tests exercise ownership and revision checks. Deployment and live authentication require separate verification.

## Reading order

Start with [README](README.md) for setup, [PRD](PRD.md) for product goals and [RULES](RULES.md) for behavior. Consult [DESIGN_SYSTEM](DESIGN_SYSTEM.md) for interface decisions and [AGENTS](AGENTS.md) for the working agreement. Update this record when a decision changes.
