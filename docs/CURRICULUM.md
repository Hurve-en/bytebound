# JavaScript and SQL practice

Open **Courses**, choose a subject and select a topic. Each topic contains ten problems. **All** shows the full course sequence. A difficulty filter narrows the topic list and problem numbers. **Next** continues to the next matching problem, even across topics. Topic notes give a short explanation before the first attempt. Reading them preserves full XP.

## JavaScript · 200 problems

| Topics | Skills |
| --- | --- |
| 1–4 | JavaScript warm-up, values and operators, string processing, decisions |
| 5–8 | Loops and numbers, functions and scope, arrays, objects and destructuring |
| 9–12 | Array pipelines, closures and higher-order functions, classes and prototypes, maps, sets and iterators |
| 13–15 | Regular expressions and UTC dates, JSON and exceptions, promises and async functions |
| 16–18 | DOM and events, storage and Fetch, ES modules |
| 19–20 | Algorithms and collections, state machines and graphs |

Use the function name in the prompt. Choose your own parameter names. QuickJS checks behavior on multiple inputs. For module exercises, import from the supplied tools module and export the requested function. Async tasks require a promise. A working alternative can pass even if it uses another technique.

The browser exercises run inside QuickJS using [offline simulations](../src/labs/browserPractice.ts). They provide a single #app element, basic child nodes, click handlers, in-memory string storage and canned responses. Use a real browser project for layout, event propagation, accessibility testing and live requests. This course does not teach a specific framework or the Node.js runtime.

The scope draws on the [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) and [MDN browser scripting curriculum](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting).

## SQL · 180 problems

| Topics | Skills |
| --- | --- |
| 1–5 | Query warm-up, filtering and NULL, expressions and text, dates, aggregates and grouping |
| 6–8 | Inner and multi-table joins, outer and self joins, cross joins and set operations |
| 9–11 | Subqueries and existence, CTEs and recursion, window functions |
| 12–14 | Inserts and conflict handling, updates and deletes, schema design and constraints |
| 15–16 | Transactions and savepoints, views, indexes and triggers |
| 17–18 | Task reports and advanced analytics |

Read tasks check column values and order across multiple datasets. Refer to the shown tables for column names and relationships. Write tasks run in a fresh SQLite database. They inspect the final database and, where relevant, transaction steps and follow-up operations. Changing the practice tables cannot edit your progress database. Solutions assume SQLite syntax. Server administration, vendor-specific syntax, replication and production performance tuning need separate practice.

The scope draws on [Harvard CS50 SQL](https://cs50.harvard.edu/sql/) and the [SQLite language reference](https://www.sqlite.org/lang.html).

## Verification

[Curriculum tests](../tests/unit/curriculum.test.ts) check the size and notes of each topic and run every reference solution and a negative control. [Write tests](../tests/unit/sqlWrite.test.ts) cover transaction behavior. [Browser tests](../tests/e2e/labs.spec.ts) exercise navigation, editor feedback and offline drafts. Prior completions stay tied to their string IDs. The former 30-problem banks are included in the counts above.
