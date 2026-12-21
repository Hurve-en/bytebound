export const guides: Record<string, string> = {
  "JavaScript warm-up":
    "A function like function addOne(n) { return n + 1 } sends a value back to the caller. Printing the result alone leaves the caller with undefined.",
  "Values, types and operators":
    "Use typeof x to inspect a value and Number(x) to convert numeric text before arithmetic. Adding a string with + can join text instead of adding numbers.",
  "Strings and text":
    "Use text.trim() to remove outer spaces and text.slice(start, end) to extract characters. The end index is excluded, and neither method changes the original string.",
  "Decisions and conditions":
    "Use if (score >= 70) to include the cutoff and else for the remaining cases. Check the exact boundary because > excludes equality.",
  "Loops and number skills":
    "Use for (let i = 0; i < n; i++) for n steps when n is a nonnegative integer. Using <= here runs one extra step, even when n is zero.",
  "Functions and scope":
    "A default parameter like function cost(n = 1) supplies a value when the argument is missing or undefined. Passing null does not trigger the default.",
  "Arrays and sequences":
    "Use xs.slice(1, 3) to copy the second and third items. The similarly named splice changes the original array and takes a count as its second argument.",
  "Objects and destructuring":
    "Use const {name: label} = user to read user.name into a local variable called label. This alias does not create a separate variable called name.",
  "Array pipelines":
    "Use xs.filter(keep).map(convert) to select entries before transforming them, then reduce to combine results. Supply an initial accumulator to reduce so an empty list still works.",
  "Closures and higher-order functions":
    "A factory like n => x => n + x returns a function that remembers n. Put mutable counters inside the factory so separate instances do not share state.",
  "Classes, prototypes and this":
    "Use new Player() to create an instance and player.score() to call a method with player as this. Passing a detached method as a callback can lose that receiver, so use bind when needed.",
  "Maps, sets and iterators":
    "Use new Set(xs) for distinct values and map.set(key, value) for lookups. Check map.has(key) before assuming a falsy value means the key is absent.",
  "Regular expressions and UTC dates":
    "Use ^ and $ to match an entire date string, then check the date with UTC methods such as getUTCDate(). A pattern can accept an impossible day, and JavaScript can silently roll it into the next month.",
  "JSON, exceptions and validation":
    "Wrap JSON.parse(text) in try and catch to handle invalid syntax. A valid JSON value can still be null or have missing fields, so check the shape before using it.",
  "Promises and async functions":
    "Use await inside an async function to read a fulfilled value, and Promise.all for independent operations. One rejection rejects the combined promise, so use Promise.allSettled when every outcome matters.",
  "DOM and events":
    "Use element.addEventListener('click', handler) to register a callback and element.textContent to update visible text. Passing handler() calls it during setup instead of waiting for the click.",
  "Storage and Fetch":
    "Use localStorage.getItem(key) to read saved text and await fetch(url) to obtain a simulated response. An HTTP error can still fulfill the promise, so inspect response.ok before relying on the body.",
  "ES modules":
    "Use import {fee} from 'tools' for a named export and import format from 'tools' for a default export. Braces request an exact exported name unless you rename it with as.",
  "Algorithms and collections":
    "Use a stack with push and pop for nested items or a Map for repeated lookups. Check what should happen when the input is empty or a value occurs twice.",
  "State machines and graphs":
    "Represent the current state explicitly and use a Set to track visited nodes during traversal. Mark a node when scheduling it to avoid repeatedly adding the same work in a cycle.",
  "SQL warm-up":
    "SELECT title FROM tasks chooses one column and WHERE done = 0 limits rows to unfinished tasks. Add ORDER BY id when order matters because a table has no guaranteed display order.",
  "Filtering and NULL":
    "Use WHERE city IS NULL to find missing cities and IS NOT NULL to keep known ones. Comparing a column to NULL with = produces an unknown result that WHERE discards.",
  "Expressions and text":
    "Use CASE WHEN paid = 1 THEN 'yes' ELSE 'no' END to produce labels and || to combine text. Concatenating NULL yields NULL, so use COALESCE when a missing value needs a fallback.",
  "Dates and time":
    "SQLite date(day, '+1 day') moves a date forward and julianday(end) - julianday(start) measures elapsed days. Count both endpoints only if the requested interval is inclusive.",
  "Aggregates and grouping":
    "GROUP BY buyer produces one group per buyer and HAVING COUNT(*) > 1 keeps groups with multiple rows. WHERE runs before grouping, so use HAVING for conditions on totals.",
  "Inner and multi-table joins":
    "Use orders AS o JOIN products AS p ON p.id = o.product to attach product data to each order. Joining unrelated ID columns can accidentally match rows with the same number.",
  "Outer, self and cross joins":
    "A LEFT JOIN preserves unmatched left rows, a self join uses two aliases for one table and a CROSS JOIN pairs every row. A right-side condition in WHERE can remove unmatched rows, so put match conditions in ON.",
  "Set operations":
    "UNION combines unique rows, INTERSECT keeps shared rows and EXCEPT removes matches from the first result. Use UNION ALL if repeated rows carry meaning, and align the columns in both queries.",
  "Subqueries and existence":
    "Use EXISTS (SELECT 1 FROM orders o WHERE o.buyer = m.id) to check for a matching order per member m. Without the link to m, one order anywhere could make every member qualify.",
  "CTEs and recursion":
    "WITH names AS (SELECT name FROM members) creates a result you can reuse within one statement. For WITH RECURSIVE include a starting row and a stopping condition to prevent endless expansion.",
  "Window functions":
    "Use ROW_NUMBER() OVER (PARTITION BY buyer ORDER BY day, id) to number each buyer’s orders without collapsing rows. The window order controls numbering, so add an outer ORDER BY for display order.",
  "Inserts and conflict handling":
    "Name target columns in INSERT INTO stock(name, qty) VALUES ('Pen', 2) so omitted columns use defaults. A duplicate unique name can fail, so choose ON CONFLICT(name) DO UPDATE only when an existing row should change.",
  "Updates and deletes":
    "Use UPDATE stock SET qty = qty + 1 to change quantities or DELETE FROM stock to remove rows. Both affect every row without a WHERE clause, so check the intended filter first.",
  "Table design and constraints":
    "Use PRIMARY KEY for row identity, UNIQUE for distinct values and CHECK(qty >= 0) for a quantity rule. A CHECK can accept NULL, so add NOT NULL when a value is required.",
  "Transactions and savepoints":
    "BEGIN and COMMIT group changes, while SAVEPOINT step lets you undo part of a transaction with ROLLBACK TO step. Rolling back to the savepoint keeps it active, so RELEASE it when finished.",
  "Views, indexes and triggers":
    "CREATE VIEW names a query, CREATE INDEX speeds matching lookups and CREATE TRIGGER runs logic on row changes. In a trigger use OLD for previous values and NEW for replacements, since a deletion has no NEW row.",
  "Task reports":
    "Use SUM(CASE WHEN done = 1 THEN points ELSE 0 END) to total completed points while retaining every team in a grouped report. Filtering out unfinished rows before grouping can hide teams with no completed work.",
  "Advanced analytics":
    "Use LAG(done) OVER (PARTITION BY team ORDER BY id) to compare each task with its predecessor. The first row has no predecessor, so handle its NULL explicitly before labeling runs.",
};
