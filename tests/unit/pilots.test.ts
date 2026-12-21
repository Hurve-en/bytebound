import { execFileSync } from "node:child_process";
import { test, expect } from "vitest";
import { pilots } from "../../src/labs/pilots";

const variations: Record<string, [string, string, string]> = {
  py_task_label: [
    'return "[ ] " + (x.strip() if x.strip() else "Untitled")',
    "title.strip()",
    "title",
  ],
  py_open_tasks: [
    `result = []
for item in x:
    if not item[1]:
        result.append(item[0])
return result`,
    "done == 0",
    "done == 1",
  ],
  py_latest_change: [
    `rows = {}
for task, revision, status in sorted(x, key=lambda r: r[1]):
    rows[task] = status
return [list(pair) for pair in sorted(rows.items())]`,
    ">=",
    ">",
  ],
  py_dependency_order: [
    `needs = dict(x)
if any(n not in needs for row in needs.values() for n in row):
    return "Unknown"
done = []
while len(done) < len(needs):
    for name in sorted(needs):
        if name not in done and set(needs[name]) <= set(done):
            done.append(name)
            break
    else:
        return "Cycle"
return done`,
    "min(ready)",
    "max(ready)",
  ],
  py_merge_histories: [
    `from heapq import merge
seen, live, archived = set(), {}, {}
for _, _, _, event, task, action in merge(*x, key=lambda e:e[:3]):
    if event in seen: continue
    seen.add(event)
    if action == "delete":
        if task not in archived: archived[task] = live.pop(task, None)
    elif action == "restore":
        old = archived.pop(task, None)
        if old is not None: live[task] = old
    elif task not in archived:
        live[task] = action
return [list(pair) for pair in sorted(live.items())]`,
    "task not in hidden",
    "True",
  ],
  api_read_result: [
    'return "Missing" if x[0] == 404 else x[1]["title"]',
    "status == 200",
    '"title" in body',
  ],
  api_build_query: [
    `from urllib.parse import quote_plus
if x[1] >= 1:
    return "?tag=" + quote_plus(x[0]) + "&page=" + str(x[1])`,
    "page < 1",
    "page < 0",
  ],
  api_collect_pages: [
    `visited, ids, cursor = [], {}, "a"
while cursor:
    if cursor in visited: return "Loop"
    visited.append(cursor)
    _, block, cursor = next(row for row in x if row[0] == cursor)
    ids.update(dict.fromkeys(block))
return list(ids)`,
    "task not in result",
    "True",
  ],
  api_retry_budget: [
    `calls = delay = 0
for status, wait in x[:3]:
    if calls:
        if delay + previous > 5: break
        delay += previous
    calls += 1
    if status != 429: break
    previous = wait
return [calls, delay]`,
    "waited + delay > 5",
    "waited + delay >= 5",
  ],
  api_recover_create: [
    `records = list(x[0])
out = []
for key, title, mode in x[1]:
    if mode == "restart": continue
    row = next((r for r in records if r[0] == key), None)
    if row is None:
        row = [key, title, 1 + max([0] + [r[2] for r in records])]
        records.append(row)
    if title != row[1]: out.append("Conflict")
    elif mode == "ok": out.append(row[2])
return [out, len(records) - len(x[0]), records]`,
    'outcome == "ok"',
    "True",
  ],
};

test("each tier accepts an independent solution and distinguishes a near miss", () => {
  for (const track of Object.values(pilots)) {
    expect(track.map((q) => q.difficulty)).toEqual([
      "Easy",
      "Medium",
      "Hard",
      "Extreme",
      "Nightmare",
    ]);
  }
  const samples = Object.values(pilots)
    .flat()
    .map((q) => {
      const [body, before, after] = variations[q.id];
      const name = q.id.slice(q.id.indexOf("_") + 1);
      const alternative =
        "def " + name + "(x):\n    " + body.replaceAll("\n", "\n    ");
      return [
        name,
        q.cases,
        [q.answer, alternative, q.answer.replace(before, after)],
      ];
    });
  execFileSync(
    "python3",
    [
      "-I",
      "-c",
      `
import sys, json, copy
for name, cases, variants in json.load(sys.stdin):
    for i, script in enumerate(variants):
        scope = {}
        exec(script, scope)
        outputs = [scope[name](copy.deepcopy(x)) for x, _ in cases]
        correct = outputs == [y for _, y in cases]
        assert correct == (i < 2), (name, i, outputs)
`,
    ],
    { input: JSON.stringify(samples) },
  );
});
