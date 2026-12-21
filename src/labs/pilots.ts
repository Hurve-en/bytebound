import { pythonLiteral } from "./pythonLiteral";
import type { Lesson } from "./content";

type Brief = Pick<
  Lesson,
  "difficulty" | "title" | "prompt" | "why" | "transfer"
> & {
  cases: [unknown, unknown][];
  hints: string[];
  answer: string;
};

function lesson(prefix: "py" | "api", brief: Brief): Lesson {
  const signature = brief.answer.split(":")[0].slice(4);
  const name = signature.split("(")[0];
  const example = brief.cases
    .slice(0, 2)
    .map(
      ([input, output]) =>
        name + "(" + pythonLiteral(input) + ") → " + pythonLiteral(output),
    )
    .join("\n");
  return {
    ...brief,
    id: prefix + "_" + name,
    example,
    prompt:
      "Define " +
      signature +
      ". " +
      brief.prompt +
      (brief.cases.some(([, value]) => Array.isArray(value))
        ? " Use lists for all bracketed results, including nested rows."
        : ""),
  };
}

export const pilots: Record<"Python" | "API Engineering", Lesson[]> = {
  Python: [
    lesson("py", {
      difficulty: "Easy",
      title: "Task label",
      prompt:
        'Trim whitespace from both ends of the title. Use "Untitled" if nothing remains. Return "[ ] " followed by the cleaned title. Keep internal spaces.',
      cases: [
        ["  Read  ", "[ ] Read"],
        ["  ", "[ ] Untitled"],
        ["", "[ ] Untitled"],
        ["\tA  B\n", "[ ] A  B"],
        ["0", "[ ] 0"],
      ],
      hints: [
        "Use str.strip() on the title.",
        "An empty string is false in an or expression.",
      ],
      answer: `def task_label(title):
    return "[ ] " + (title.strip() or "Untitled")`,
      why: "Strip first so a spaces-only title triggers the fallback. Splitting and rejoining would change internal spacing.",
      transfer: "How would you mark a completed task with [x]?",
    }),
    lesson("py", {
      difficulty: "Medium",
      title: "Open tasks",
      prompt:
        "Each row is [integer ID, done flag]. Return a list of IDs whose flag is 0 (open). Skip 1 (done). Keep the original order and duplicates.",
      cases: [
        [
          [
            [1, 0],
            [2, 1],
            [3, 0],
          ],
          [1, 3],
        ],
        [[], []],
        [
          [
            [4, 0],
            [0, 0],
            [4, 0],
            [2, 1],
          ],
          [4, 0, 4],
        ],
        [[[1, 1]], []],
      ],
      hints: [
        "Unpack each pair as task, done.",
        "Append the ID only when done == 0.",
      ],
      answer: `def open_tasks(tasks):
    return [task for task, done in tasks if done == 0]`,
      why: "Filtering rows in sequence keeps their order. A set would discard repeated IDs.",
      transfer: "Return only the first three open IDs.",
    }),
    lesson("py", {
      difficulty: "Hard",
      title: "Latest change wins",
      prompt:
        "Each event is [integer ID, revision number, status text]. For each ID keep the highest revision, using the last input on ties. Return [ID, status] pairs in ascending ID order.",
      cases: [
        [
          [
            [2, 3, "done"],
            [2, 2, "open"],
          ],
          [[2, "done"]],
        ],
        [
          [
            [4, 1, "open"],
            [4, 1, "done"],
            [1, 0, "open"],
          ],
          [
            [1, "open"],
            [4, "done"],
          ],
        ],
        [[], []],
        [
          [
            [3, 1, "done"],
            [1, 4, "done"],
            [3, 2, "open"],
            [1, 3, "open"],
          ],
          [
            [1, "done"],
            [3, "open"],
          ],
        ],
      ],
      hints: [
        "Track one winning row per ID.",
        "Replace on >= so later ties win, then sort IDs.",
      ],
      answer: `def latest_change(events):
    latest = {}
    for task, revision, status in events:
        if task not in latest or revision >= latest[task][0]:
            latest[task] = (revision, status)
    return [[task, latest[task][1]] for task in sorted(latest)]`,
      why: "Comparing revisions within each task prevents a stale event from undoing a change. A strict greater-than comparison loses the last tie.",
      transfer: "Include the winning revision in each result row.",
    }),
    lesson("py", {
      difficulty: "Extreme",
      title: "Dependency planner",
      prompt:
        'Each row is [unique task name, list of prerequisite names]. Return a list of task names, choosing the alphabetically first currently ready task at each step. Return "Unknown" if any name is missing, even when a cycle exists. Otherwise return "Cycle" for an impossible order.',
      cases: [
        [
          [
            ["C", ["B", "A"]],
            ["B", []],
            ["A", []],
          ],
          ["A", "B", "C"],
        ],
        [
          [
            ["A", ["B"]],
            ["B", ["A"]],
          ],
          "Cycle",
        ],
        [[["A", ["A", "Z"]]], "Unknown"],
        [
          [
            ["C", []],
            ["B", []],
            ["A", ["B"]],
          ],
          ["B", "A", "C"],
        ],
        [[], []],
        [[["Z", ["Z"]]], "Cycle"],
        [[["B", ["A"]]], "Unknown"],
      ],
      hints: [
        "Check names before scheduling anything.",
        "A task is ready when its prerequisites are a subset of completed names. Pick just one before recomputing.",
      ],
      answer: `def dependency_order(tasks):
    pending = {name: set(needs) for name, needs in tasks}
    if any(needs - pending.keys() for needs in pending.values()):
        return "Unknown"
    order = []
    while pending:
        ready = [name for name, needs in pending.items() if not needs]
        if not ready:
            return "Cycle"
        task = min(ready)
        order.append(task)
        del pending[task]
        for needs in pending.values():
            needs.discard(task)
    return order`,
      why: "Removing one completed prerequisite at a time lets newly ready names compete immediately. A stalled schedule after name validation means a cycle.",
      transfer: "Return all tasks that can start together in each round.",
    }),
    lesson("py", {
      difficulty: "Nightmare",
      title: "Merge offline task histories",
      prompt:
        'Each device sends a sorted list of [time, device, sequence, event ID, task ID, action]. Merge all streams by numeric time, device name then numeric sequence. Ignore repeated event IDs after the first. Actions are "delete", "restore" or a title. Delete hides the task and blocks title changes until restore. Restore reveals the prior title if any. Return visible [integer task ID, title] pairs sorted by ID. Replaying a batch must leave the same result.',
      cases: [
        [
          [
            [
              [1, "A", 1, 1, 2, "Read"],
              [3, "A", 2, 3, 2, "Write"],
            ],
            [[2, "B", 1, 2, 2, "delete"]],
          ],
          [],
        ],
        [
          [
            [
              [1, "A", 1, 1, 1, "Run"],
              [3, "A", 2, 3, 1, "restore"],
            ],
            [[2, "B", 1, 2, 1, "delete"]],
          ],
          [[1, "Run"]],
        ],
        [
          [
            [
              [1, "B", 1, 2, 2, "B"],
              [1, "B", 2, 3, 2, "C"],
            ],
            [
              [1, "A", 1, 1, 2, "A"],
              [2, "A", 2, 4, 1, "X"],
            ],
          ],
          [
            [1, "X"],
            [2, "C"],
          ],
        ],
        [
          [
            [
              [1, "A", 1, 1, 1, "Old"],
              [2, "A", 2, 2, 1, "New"],
              [3, "A", 3, 1, 1, "Old"],
            ],
          ],
          [[1, "New"]],
        ],
        [
          [
            [
              [1, "A", 1, 1, 1, "Old"],
              [2, "A", 2, 2, 1, "New"],
            ],
            [
              [1, "A", 1, 1, 1, "Old"],
              [2, "A", 2, 2, 1, "New"],
            ],
          ],
          [[1, "New"]],
        ],
        [
          [
            [
              [1, "A", 1, 1, 1, "Old"],
              [2, "A", 2, 2, 1, "delete"],
              [3, "A", 3, 3, 1, "Lost"],
              [4, "A", 4, 4, 1, "restore"],
            ],
          ],
          [[1, "Old"]],
        ],
        [[], []],
      ],
      hints: [
        "Flatten and sort by row[:3]. Keep a set of seen event IDs.",
        "Use a title dictionary and a separate set of hidden IDs. Restore should remove the block without inventing a title.",
      ],
      answer: `def merge_histories(streams):
    seen, hidden, titles = set(), set(), {}
    events = [event for stream in streams for event in stream]
    for time, device, seq, event, task, action in sorted(events, key=lambda row: row[:3]):
        if event in seen:
            continue
        seen.add(event)
        if action == "delete":
            hidden.add(task)
        elif action == "restore":
            hidden.discard(task)
        elif task not in hidden:
            titles[task] = action
    return [[task, titles[task]] for task in sorted(titles.keys() - hidden)]`,
      why: "Event IDs prevent replay. Remembering a deletion separately prevents late edits from bringing a task back and preserves its title for restoration.",
      transfer:
        "Merge sorted streams lazily with heapq.merge to limit memory use.",
    }),
  ],
  "API Engineering": [
    lesson("api", {
      difficulty: "Easy",
      title: "Read the result",
      prompt:
        'The simulated response is [status code, body dictionary]. Return the body’s "title" on 200. Return "Missing" for a 404, even if the body contains a title. These are the only statuses.',
      cases: [
        [[200, { title: "Read" }], "Read"],
        [[404, {}], "Missing"],
        [[404, { title: "Error" }], "Missing"],
        [[200, { title: "" }], ""],
        [[200, { title: "Ship", id: 5 }], "Ship"],
      ],
      hints: [
        "Unpack status, body = response.",
        "Check status before reading body['title'].",
      ],
      answer: `def read_result(response):
    status, body = response
    return body["title"] if status == 200 else "Missing"`,
      why: "A 404 body can omit the title or describe an error. Inspect the status first.",
      transfer: "Add a separate result for a 403 response.",
    }),
    lesson("api", {
      difficulty: "Medium",
      title: "Build a query",
      prompt:
        "Given [tag text, integer page], return a query string starting with ? and containing tag then page. Use urllib.parse.urlencode form encoding (spaces become +). Return None for pages below 1. Keep empty tags.",
      cases: [
        [["UI design", 2], "?tag=UI+design&page=2"],
        [["A&B", 1], "?tag=A%26B&page=1"],
        [["x", 0], null],
        [["", -1], null],
        [["", 3], "?tag=&page=3"],
        [["C++/é", 12], "?tag=C%2B%2B%2F%C3%A9&page=12"],
      ],
      hints: [
        "Reject nonpositive pages before encoding.",
        "urlencode accepts ordered key-value pairs. Add the leading ? yourself.",
      ],
      answer: `def build_query(filters):
    from urllib.parse import urlencode
    tag, page = filters
    if page < 1:
        return None
    return "?" + urlencode([("tag", tag), ("page", page)])`,
      why: "Encoding each value keeps embedded & and + characters from changing the structure of the query.",
      transfer: "Include an optional owner filter after page.",
    }),
    lesson("api", {
      difficulty: "Hard",
      title: "Collect every page",
      prompt:
        'Each simulated page is [link, list of integer task IDs, next link]. Start at "a" regardless of row order. Follow links until "" and return unique IDs in first-seen order. Return "Loop" for a repeated link. Every nonempty link exists. Ignore unreachable pages.',
      cases: [
        [
          [
            ["a", [1, 2], "b"],
            ["b", [2, 3], ""],
          ],
          [1, 2, 3],
        ],
        [[["a", [], "a"]], "Loop"],
        [
          [
            ["b", [4, 4, 1], ""],
            ["a", [9], "b"],
            ["c", [3], "c"],
          ],
          [9, 4, 1],
        ],
        [
          [
            ["a", [1], "b"],
            ["b", [2], "a"],
          ],
          "Loop",
        ],
        [[["a", [], ""]], []],
        [
          [
            ["a", [], "c"],
            ["c", [0], ""],
          ],
          [0],
        ],
      ],
      hints: [
        "Index pages by link and keep a set of visited links.",
        "Use a separate list for unique IDs. Stop before reading a visited link again.",
      ],
      answer: `def collect_pages(pages):
    lookup = {key: (ids, nxt) for key, ids, nxt in pages}
    seen, result, link = set(), [], "a"
    while link:
        if link in seen:
            return "Loop"
        seen.add(link)
        ids, link = lookup[link]
        for task in ids:
            if task not in result:
                result.append(task)
    return result`,
      why: "Repeated IDs are valid across pages. Only revisiting a link proves a loop.",
      transfer: "Accept a caller-supplied starting link.",
    }),
    lesson("api", {
      difficulty: "Extreme",
      title: "Retry within budget",
      prompt:
        "Simulate calls from a list of [status, Retry-After seconds] pairs with nonnegative integer delays. Return [calls, seconds waited]. Only retry a 429, only if another response exists and only if you can afford the full delay. Allow at most three calls and five seconds total. Stop on all other statuses. Never sleep or use a network.",
      cases: [
        [
          [
            [429, 2],
            [200, 0],
          ],
          [2, 2],
        ],
        [
          [
            [400, 1],
            [200, 0],
          ],
          [1, 0],
        ],
        [[], [0, 0]],
        [
          [
            [429, 5],
            [429, 0],
            [429, 0],
            [200, 0],
          ],
          [3, 5],
        ],
        [
          [
            [429, 3],
            [429, 3],
            [200, 0],
          ],
          [2, 3],
        ],
        [[[429, 2]], [1, 0]],
        [
          [
            [429, 6],
            [200, 0],
          ],
          [1, 0],
        ],
        [
          [
            [200, 0],
            [429, 1],
          ],
          [1, 0],
        ],
        [
          [
            [429, 1],
            [429, 1],
            [429, 1],
            [200, 0],
          ],
          [3, 2],
        ],
      ],
      hints: [
        "Count each response you consume, including errors.",
        "Cap the input at three rows. Add the delay only if there will be a next call.",
      ],
      answer: `def retry_budget(responses):
    calls = waited = 0
    limit = min(3, len(responses))
    for status, delay in responses[:limit]:
        calls += 1
        if status != 429 or calls == limit or waited + delay > 5:
            break
        waited += delay
    return [calls, waited]`,
      why: "A delay pays for the next call. Charging it after the final response would waste simulated time.",
      transfer: "Accept caller-defined call and wait limits.",
    }),
    lesson("api", {
      difficulty: "Nightmare",
      title: "Recover a lost response",
      prompt:
        'Simulate [saved rows, requests]. Saved rows are [unique key, title, positive task ID]. Each request is [key, title, outcome]. For a new key create one task with max existing ID + 1 (start at 1). Identical retries reuse the ID. A changed title for an existing key returns "Conflict" without writing. For "lost", commit a valid request but omit its reply. For "ok", append the ID. Conflicts always reply. "restart" preserves rows and emits nothing (ignore its key and title). Return [replies, count of new creations, final rows in original then creation order].',
      cases: [
        [
          [
            [],
            [
              ["k", "Read", "lost"],
              ["k", "Read", "ok"],
            ],
          ],
          [[1], 1, [["k", "Read", 1]]],
        ],
        [
          [[["a", "Run", 7]], [["a", "Edit", "ok"]]],
          [["Conflict"], 0, [["a", "Run", 7]]],
        ],
        [
          [[], []],
          [[], 0, []],
        ],
        [
          [
            [
              ["x", "A", 9],
              ["y", "B", 3],
            ],
            [
              ["k", "C", "lost"],
              ["", "", "restart"],
              ["k", "C", "ok"],
              ["x", "A", "ok"],
              ["k", "Z", "lost"],
              ["m", "C", "ok"],
            ],
          ],
          [
            [10, 9, "Conflict", 11],
            2,
            [
              ["x", "A", 9],
              ["y", "B", 3],
              ["k", "C", 10],
              ["m", "C", 11],
            ],
          ],
        ],
        [
          [
            [],
            [
              ["x", "R", "ok"],
              ["x", "R", "ok"],
              ["x", "U", "ok"],
              ["x", "R", "ok"],
            ],
          ],
          [[1, 1, "Conflict", 1], 1, [["x", "R", 1]]],
        ],
        [
          [[], [["p", "Build", "lost"]]],
          [[], 1, [["p", "Build", 1]]],
        ],
      ],
      hints: [
        "Index existing rows by key and track the largest ID separately.",
        "Commit before deciding whether a reply is visible. Count only new keys. Use the same rows through restarts.",
      ],
      answer: `def recover_create(batch):
    saved, requests = batch
    rows = list(saved)
    index = {key: (title, task) for key, title, task in saved}
    last = max((row[2] for row in saved), default=0)
    replies = []
    for key, title, outcome in requests:
        if outcome == "restart":
            continue
        if key not in index:
            last += 1
            index[key] = (title, last)
            rows.append([key, title, last])
        original, task = index[key]
        if original != title:
            replies.append("Conflict")
        elif outcome == "ok":
            replies.append(task)
    return [replies, len(rows) - len(saved), rows]`,
      why: "Store the payload and ID together before replying. A lost reply changes what the client sees, not whether the server created the task. A retry with a changed title must leave the original intact.",
      transfer:
        "Replay a new batch using the final rows as the starting state.",
    }),
  ],
};
