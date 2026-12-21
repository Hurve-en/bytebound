import type { Difficulty, Lesson } from "./content";

function task(
  difficulty: Difficulty,
  name: string,
  title: string,
  prompt: string,
  answer: string,
  why: string,
  ...cases: [unknown, unknown][]
): Lesson {
  return {
    id: "js-" + name,
    difficulty,
    title,
    prompt: "Define " + name + " with one argument. " + prompt,
    answer: "const " + name + " = " + answer + ";",
    why,
    cases,
    example: cases
      .slice(0, 2)
      .map(
        ([input, output]) =>
          name + "(" + JSON.stringify(input) + ") → " + JSON.stringify(output),
      )
      .join("\n"),
  };
}

export const javascriptChallenges = [
  task(
    "Easy",
    "clean",
    "Trim a task name",
    "Remove whitespace from both ends of a string. Keep internal spaces.",
    "s => s.trim()",
    "trim stops when it reaches a non-space character on each side.",
    ["  Read now ", "Read now"],
    ["   ", ""],
    ["\ta  b\n", "a  b"],
  ),
  task(
    "Easy",
    "allDone",
    "Check the task list",
    "Return true if every boolean in a nonempty array is true. Return false for an empty array.",
    "a => a.length > 0 && a.every(Boolean)",
    "An empty array passes every by default. Check its length first.",
    [[true, true], true],
    [[], false],
    [[true, false], false],
    [[false], false],
  ),
  task(
    "Medium",
    "clamp",
    "Keep health in bounds",
    "Return the input number limited to the inclusive range 0 to 100. Keep decimals.",
    "x => Math.max(0, Math.min(100, x))",
    "Apply the upper bound first, then raise any negative result to zero.",
    [-3, 0],
    [102, 100],
    [35.5, 35.5],
    [0, 0],
  ),
  task(
    "Medium",
    "tags",
    "Normalize search tags",
    "Split a comma-separated string. Trim each piece, lowercase it and drop empty strings. Keep duplicates in order.",
    's => s.split(",").map(t => t.trim().toLowerCase()).filter(Boolean)',
    "Filter after trimming so a spaces-only tag becomes empty.",
    [" UI, ,SQL ", ["ui", "sql"]],
    [",", []],
    ["A,a,,B", ["a", "a", "b"]],
  ),
  task(
    "Medium",
    "median",
    "Middle completion time",
    "Return the numeric median of an array of numbers. Average the middle pair for even counts. Return null if empty.",
    `a => {
  a.sort((x,y) => x-y);
  const i = Math.floor(a.length/2);
  if (!a.length) return null;
  return a.length%2 ? a[i] : (a[i-1]+a[i])/2;
}`,
    "A numeric comparator avoids placing 10 before 2. The middle pair straddles the halfway index.",
    [[10, 1, 2], 2],
    [[3, 4], 3.5],
    [[], null],
    [[-9, 0, -4, 10], -2],
  ),
  task(
    "Medium",
    "streak",
    "Best winning streak",
    "Return the longest consecutive run of true in a boolean array. Return 0 if there are no wins.",
    `a => {
  let best = 0, run = 0;
  for (const win of a) {
    run = win ? run+1 : 0;
    best = Math.max(best, run);
  }
  return best;
}`,
    "Count the current run separately so a loss cannot erase the record.",
    [[true, true, false, true], 2],
    [[], 0],
    [[false], 0],
    [[false, true, true, true], 3],
  ),
  task(
    "Hard",
    "pairs",
    "Count matching pairs",
    "Count index pairs i < j with equal string values. Each index can occur in multiple pairs.",
    `a => {
  const counts = new Map();
  let total = 0;
  for (const key of a) {
    const n = counts.get(key) ?? 0;
    total += n;
    counts.set(key, n+1);
  }
  return total;
}`,
    "Each new copy pairs with every earlier copy of the same value.",
    [["a", "a", "a"], 3],
    [["x", "y"], 0],
    [["a", "b", "a", "b"], 2],
    [[], 0],
    [["constructor", "constructor"], 1],
  ),
  task(
    "Hard",
    "compress",
    "Compress repeated actions",
    "Turn consecutive equal strings into [string, count] pairs in input order. Separate non-adjacent runs.",
    `a => {
  const out = [];
  for (const s of a) {
    const last = out.at(-1);
    if (last && last[0] === s) last[1]++;
    else out.push([s,1]);
  }
  return out;
}`,
    "Only the last run can grow. A different action always starts a new pair.",
    [
      ["a", "a", "b", "a"],
      [
        ["a", 2],
        ["b", 1],
        ["a", 1],
      ],
    ],
    [[], []],
    [["", ""], [["", 2]]],
  ),
  task(
    "Hard",
    "brackets",
    "Validate nested groups",
    "Return whether every opening bracket closes in the right order. Input contains only (), [] and {}. Empty input is valid.",
    `s => {
  const stack = [], close = {"(":")","[":"]","{":"}"};
  for (const c of s) {
    if (close[c]) stack.push(close[c]);
    else if (stack.pop() !== c) return false;
  }
  return !stack.length;
}`,
    "Store expected closers in reverse order. An unfinished stack means a closer is missing.",
    ["([]){}", true],
    ["([)]", false],
    ["", true],
    ["]", false],
    ["((", false],
  ),
  task(
    "Hard",
    "chunks",
    "Batch task uploads",
    "Given [items, size] with an array and integer size, split into ordered groups of at most size. Fill each group before the next. Return [] for size below 1.",
    `([a,n]) => {
  const out = [];
  if (n > 0) for (let i=0; i<a.length; i+=n) out.push(a.slice(i,i+n));
  return out;
}`,
    "slice stops at the end automatically. Check the step before looping.",
    [
      [[1, 2, 3], 2],
      [[1, 2], [3]],
    ],
    [[[1], 0], []],
    [[[], 1], []],
    [
      [[1, 2, 3, 4], 2],
      [
        [1, 2],
        [3, 4],
      ],
    ],
  ),
  task(
    "Hard",
    "podium",
    "Rank tied scores",
    "For each number return its rank in original order. Rank is one plus the number of distinct higher scores.",
    `a => {
  const scores = [...new Set(a)].sort((x,y) => y-x);
  return a.map(x => scores.indexOf(x)+1);
}`,
    "Distinct scores sorted high to low give dense ranks without gaps.",
    [
      [5, 8, 8, 1],
      [2, 1, 1, 3],
    ],
    [[], []],
    [
      [-5, -3, -3, 10],
      [3, 2, 2, 1],
    ],
  ),
  task(
    "Hard",
    "merge",
    "Unite focus blocks",
    "Merge overlapping or touching closed intervals [start,end] where start ≤ end. Return intervals in ascending start order.",
    `a => {
  const out = [];
  for (const [x,y] of a.sort((p,q) => p[0]-q[0])) {
    const last = out.at(-1);
    if (last && x <= last[1]) last[1] = Math.max(last[1],y);
    else out.push([x,y]);
  }
  return out;
}`,
    "Sorting makes overlaps adjacent. Preserve the larger end when a block is nested.",
    [
      [
        [4, 6],
        [2, 4],
        [9, 10],
      ],
      [
        [2, 6],
        [9, 10],
      ],
    ],
    [[], []],
    [
      [
        [1, 10],
        [3, 5],
        [8, 12],
      ],
      [[1, 12]],
    ],
  ),
  task(
    "Extreme",
    "cache",
    "Manage recent tabs",
    "Given [capacity, visits] with a nonnegative integer and string array, return unique open tabs from least to most recent. Each visit refreshes a tab. Evict the oldest if over capacity.",
    `([n, visits]) => {
  const tabs = new Set();
  for (const v of visits) {
    tabs.delete(v);
    tabs.add(v);
    if (tabs.size > n) tabs.delete(tabs.values().next().value);
  }
  return [...tabs];
}`,
    "Deleting before adding changes insertion order even for an existing tab.",
    [
      [2, ["a", "b", "a", "c"]],
      ["a", "c"],
    ],
    [[0, ["a"]], []],
    [
      [3, ["a", "b", "a"]],
      ["b", "a"],
    ],
    [[1, []], []],
  ),
  task(
    "Extreme",
    "limit",
    "Throttle requests",
    "For sorted integer timestamps, return accepted times in order. Accept at most two in any window (t−10,t]. Reject excess arrivals without counting them. Duplicates are separate arrivals.",
    `times => {
  const out = [];
  for (const t of times)
    if (out.length < 2 || out.at(-2) <= t-10) out.push(t);
  return out;
}`,
    "The second most recent accepted time determines whether two slots are occupied.",
    [
      [0, 1, 2, 10, 11],
      [0, 1, 10, 11],
    ],
    [
      [5, 5, 5],
      [5, 5],
    ],
    [[], []],
    [
      [1, 2, 8, 11, 11, 12],
      [1, 2, 11, 12],
    ],
  ),
  task(
    "Extreme",
    "wallet",
    "Replay coin transactions",
    "Start at zero. For [key, signed integer change] entries apply only the first occurrence of each string key. Skip changes making the balance negative, marking even rejected keys seen. Return [balance, rejected keys in order].",
    `events => {
  const seen = new Set(), bad = [];
  let balance = 0;
  for (const [id,n] of events) {
    if (seen.has(id)) continue;
    seen.add(id);
    if (balance+n < 0) bad.push(id);
    else balance += n;
  }
  return [balance,bad];
}`,
    "Record keys before checking the balance so a rejected debit cannot run again after a deposit.",
    [
      [
        ["a", 4],
        ["a", 5],
        ["b", -4],
      ],
      [0, []],
    ],
    [
      [
        ["x", -2],
        ["y", 4],
        ["x", -2],
      ],
      [4, ["x"]],
    ],
    [[], [0, []]],
    [
      [
        ["b", -1],
        ["a", -2],
      ],
      [0, ["b", "a"]],
    ],
  ),
  task(
    "Extreme",
    "undo",
    "Undo and redo edits",
    "Start with empty text. A + prefix appends the rest of that string as one edit and clears redo. Undo removes the last edit. Redo restores the last undone edit. Ignore unavailable actions. Return the final text.",
    `actions => {
  const edits = [], redo = [];
  for (const a of actions) {
    if (a.startsWith("+")) { edits.push(a.slice(1)); redo.length = 0; }
    if (a === "Undo" && edits.length) redo.push(edits.pop());
    if (a === "Redo" && redo.length) edits.push(redo.pop());
  }
  return edits.join("");
}`,
    "Use separate stacks for applied and undone edits. A new edit replaces the abandoned future.",
    [["+hi", "+!", "Undo", "Redo"], "hi!"],
    [["+a", "Undo", "+b", "Redo"], "b"],
    [["Undo", "Redo"], ""],
    [["+a", "+bc", "Undo", "Undo", "Redo"], "a"],
  ),
  task(
    "Extreme",
    "path",
    "Resolve a virtual path",
    "Normalize an absolute path. Ignore empty segments and single dots. A double dot removes one segment but cannot go above root. Return an absolute path without a trailing slash except at root.",
    `path => {
  const parts = [];
  for (const p of path.split("/")) {
    if (p === "..") parts.pop();
    else if (p && p !== ".") parts.push(p);
  }
  return "/" + parts.join("/");
}`,
    "Store directory names in order. Popping an empty stack keeps you at root.",
    ["/a//./b/../c/", "/a/c"],
    ["/../../", "/"],
    ["/.../.x/../a", "/.../a"],
    ["/a/b/../../c", "/c"],
  ),
  task(
    "Nightmare",
    "schedule",
    "Schedule a release",
    "Input is an array of [unique task name, prerequisite names]. Return a valid order, always choosing the alphabetically first ready task. Names are uppercase ASCII. Return null for unknown tasks or cycles.",
    `tasks => {
  const todo = new Map(tasks), out = [];
  while (todo.size) {
    const next = [...todo.keys()].sort().find(k => todo.get(k).every(x => out.includes(x)));
    if (next === undefined) return null;
    todo.delete(next);
    out.push(next);
  }
  return out;
}`,
    "Recheck readiness after each task. If work remains but nothing is ready, the constraints cannot be met.",
    [
      [
        ["C", []],
        ["A", ["B"]],
        ["B", []],
      ],
      ["B", "A", "C"],
    ],
    [[["A", ["A"]]], null],
    [[["X", ["Y"]]], null],
    [[], []],
    [
      [
        ["B", ["A"]],
        ["A", ["B"]],
      ],
      null,
    ],
  ),
  task(
    "Nightmare",
    "route",
    "Navigate a blocked grid",
    "Given a nonempty rectangular array of strings, find the fewest up, down, left or right steps from top left to bottom right. Dots are open and # is blocked. Return -1 if unreachable or either endpoint is blocked.",
    `grid => {
  if (grid[0][0] === "#") return -1;
  const q = [[0,0,0]], seen = new Set(["0,0"]);
  for (const [r,c,d] of q) {
    if (r === grid.length-1 && c === grid[0].length-1) return d;
    for (const [x,y] of [[r+1,c],[r-1,c],[r,c+1],[r,c-1]]) {
      const key = [x,y].join(",");
      if (grid[x]?.[y] !== "." || seen.has(key)) continue;
      seen.add(key);
      q.push([x,y,d+1]);
    }
  }
  return -1;
}`,
    "A queue explores by increasing distance. Mark cells when enqueued to avoid cycles.",
    [["..", ".#"], -1],
    [["."], 0],
    [[".#.", "...", ".#."], 4],
    [["#."], -1],
    [[".#", "#."], -1],
    [["....", "###.", "....", ".###", "...."], 13],
  ),
  task(
    "Nightmare",
    "ledger",
    "Apply nested transactions",
    "Start with balance 0. Integers change the balance. Begin opens a nested transaction. Commit keeps its changes within its parent. Cancel undoes the innermost transaction. Ignore unmatched Commit or Cancel. Discard every still-open transaction at the end. Return the balance.",
    `actions => {
  let sum = 0;
  const snapshots = [];
  for (const a of actions) {
    if (typeof a === "number") sum += a;
    else if (a === "Begin") snapshots.push(sum);
    else if (a === "Commit") snapshots.pop();
    else if (snapshots.length) sum = snapshots.pop();
  }
  return snapshots[0] ?? sum;
}`,
    "Save the balance at each Begin. A nested commit discards only its own snapshot, leaving outer rollback possible.",
    [[1, "Begin", 2, "Commit"], 3],
    [[1, "Begin", 2, "Begin", 3, "Commit", "Cancel"], 1],
    [["Cancel", 7, "Begin", 4], 7],
    [["Begin", 1, "Begin", 5, "Cancel", "Commit"], 1],
    [[2, "Commit", "Begin", 4, "Begin", 3], 2],
  ),
];
