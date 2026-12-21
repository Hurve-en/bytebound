import { jsCore } from "./jsCore";
import { jsAdvanced } from "./jsAdvanced";
import { webLessons } from "./browserPractice";
import { sqlRead } from "./sqlRead";
import { sqlWrite } from "./sqlWrite";
import { javascriptChallenges } from "./javascriptChallenges";
import { sqlChallenges } from "./sqlChallenges";
export { extraSqlTables } from "./sqlChallenges";

export type Difficulty = "Easy" | "Medium" | "Hard" | "Extreme" | "Nightmare";
export const languages = ["JavaScript", "SQL"] as const;
export type Language = (typeof languages)[number];
export type Lesson = {
  topic?: string;
  inspect?: string;
  moduleSource?: string;
  browser?: boolean;
  asynchronous?: boolean;
  relational?: boolean;
  write?: boolean;
  id: string;
  title: string;
  difficulty: Difficulty;
  hints?: string[];
  transfer?: string;
  prompt: string;
  example: string;
  answer: string;
  why: string;
  cases?: [unknown, unknown][];
};
type JS = [string, string, string, string, string, [unknown, unknown][]];
const js: JS[] = [
  [
    "double",
    "Double a score",
    "Return the score multiplied by two.",
    "score => score * 2",
    "Multiplication produces a number. Return it so the caller can use it.",
    [
      [4, 8],
      [0, 0],
      [-3, -6],
    ],
  ],
  [
    "greet",
    "Welcome a player",
    "Given a name as text, return 'Hello, ' followed by the name exactly as supplied and an exclamation mark. Keep the comma and the space.",
    'name => "Hello, " + name + "!"',
    "Combine the fixed text with the name. Spaces and punctuation belong inside the quotes.",
    [
      ["Ada", "Hello, Ada!"],
      ["Leo", "Hello, Leo!"],
      ["Jo Lee", "Hello, Jo Lee!"],
    ],
  ],
  [
    "passed",
    "Check a threshold",
    "Return a boolean that is true for a score of 70 or more.",
    "score => score >= 70",
    "The comparison includes the boundary itself. A boolean differs from the text true.",
    [
      [70, true],
      [69, false],
      [99, true],
    ],
  ],
  [
    "isEven",
    "Find even numbers",
    "Return true if the input integer is even, otherwise false.",
    "n => n % 2 === 0",
    "The remainder after dividing an even integer by two is zero.",
    [
      [6, true],
      [3, false],
      [-2, true],
    ],
  ],
  [
    "initial",
    "Read the first letter",
    "Given a string of English letters, return its first letter in uppercase. Return an empty string for empty input.",
    "text => text.slice(0, 1).toUpperCase()",
    "slice stops before index 1. An empty slice is still a string.",
    [
      ["byte", "B"],
      ["", ""],
      ["Code", "C"],
    ],
  ],
  [
    "last",
    "Read the newest message",
    "Return the last string in an array, or null for an empty array.",
    "items => items.length ? items[items.length - 1] : null",
    "An array starts at index zero, so its last index is length minus one.",
    [
      [["a", "b"], "b"],
      [[], null],
      [[""], ""],
    ],
  ],
  [
    "points",
    "Transform scores",
    "Given an array of scores, return an array with one point added to each score in order. An empty array stays empty.",
    "scores => scores.map(n => n + 1)",
    "map builds an array by transforming each entry.",
    [
      [
        [0, 4],
        [1, 5],
      ],
      [
        [1, -1],
        [2, 0],
      ],
      [[], []],
    ],
  ],
  [
    "active",
    "Filter tasks",
    "Given an array of objects with a title string and a done boolean, return an array of titles where done is false. Keep the input order. Return [] if none qualify.",
    "tasks => tasks.filter(t => !t.done).map(t => t.title)",
    "filter retains unfinished tasks. map then reads each title.",
    [
      [
        [
          { title: "Plan", done: false },
          { title: "Ship", done: true },
        ],
        ["Plan"],
      ],
      [
        [
          { title: "Try", done: false },
          { title: "Read", done: false },
        ],
        ["Try", "Read"],
      ],
      [[], []],
    ],
  ],
  [
    "total",
    "Sum a cart",
    "Given an array of prices, return their sum. Include negative prices as discounts. An empty cart totals zero.",
    "prices => prices.reduce((sum, n) => sum + n, 0)",
    "Start the running total at zero so empty arrays work too.",
    [
      [[2, 3, 4], 9],
      [[], 0],
      [[10, -1], 9],
    ],
  ],
  [
    "unique",
    "Remove duplicates",
    "Given an array of strings, return an array with each distinct string once, in order of first appearance. Treat uppercase and lowercase as different.",
    "items => [...new Set(items)]",
    "A Set retains each value once in insertion order. Spread converts it back into an array.",
    [
      [
        ["x", "y", "x"],
        ["x", "y"],
      ],
      [[], []],
      [
        ["q", "q", "b"],
        ["q", "b"],
      ],
    ],
  ],
];
export const schema =
  "tasks(id INTEGER, title TEXT, done INTEGER, points INTEGER, team TEXT)";
export const rows = [
  [1, "Plan", 1, 5, "Blue"],
  [2, "Build", 0, 8, "Mint"],
  [3, "Test", 0, 3, "Blue"],
  [4, "Ship", 1, 8, "Mint"],
];
const sql = [
  [
    "titles",
    "Select one column",
    "List all task titles in ascending id order.",
    "SELECT title FROM tasks ORDER BY id",
    "SELECT names the output column. ORDER BY id fixes the row order.",
  ],
  [
    "pending",
    "Find open tasks",
    "List titles of tasks where done is 0, in ascending id order.",
    "SELECT title FROM tasks WHERE done = 0 ORDER BY id",
    "WHERE filters individual rows before ordering.",
  ],
  [
    "scores",
    "Sort a leaderboard",
    "List title and points, highest points first. Break ties by ascending id.",
    "SELECT title, points FROM tasks ORDER BY points DESC, id",
    "A second ordering key makes ties predictable.",
  ],
  [
    "top",
    "Limit the results",
    "Return the title of the highest scoring task. Prefer the lowest id for a tie.",
    "SELECT title FROM tasks ORDER BY points DESC, id LIMIT 1",
    "Sort the rows before taking the first result.",
  ],
  [
    "count",
    "Count completions",
    "Return one row with one number counting tasks where done is 1. Return 0 if none are complete.",
    "SELECT COUNT(*) FROM tasks WHERE done = 1",
    "COUNT counts the rows that survive the filter.",
  ],
  [
    "sum",
    "Sum open points",
    "Return the total points of tasks where done is 0. Return 0 if none are open.",
    "SELECT COALESCE(SUM(points), 0) FROM tasks WHERE done = 0",
    "SUM on an empty set returns NULL. COALESCE supplies a fallback.",
  ],
  [
    "teams",
    "Distinct teams",
    "List the team column once per distinct team, sorted by team name ascending.",
    "SELECT DISTINCT team FROM tasks ORDER BY team",
    "DISTINCT removes repeated output rows.",
  ],
  [
    "group",
    "Team totals",
    "Return one row per team with two columns, team and the sum of its points. Sort by team name ascending.",
    "SELECT team, SUM(points) FROM tasks GROUP BY team ORDER BY team",
    "GROUP BY forms one group per team before SUM is applied.",
  ],
  [
    "having",
    "Large teams",
    "List team names with at least two tasks, sorted alphabetically.",
    "SELECT team FROM tasks GROUP BY team HAVING COUNT(*) >= 2 ORDER BY team",
    "HAVING filters groups after aggregation.",
  ],
  [
    "above",
    "Compare with the average",
    "List titles with points strictly above the overall average, in ascending id order.",
    "SELECT title FROM tasks WHERE points > (SELECT AVG(points) FROM tasks) ORDER BY id",
    "A subquery computes the overall average for the outer comparison.",
  ],
];
export const courses: Record<Language, Lesson[]> = {
  JavaScript: js
    .map<Lesson>(([name, title, task, fn, why, cases], i) => ({
      difficulty: i < 6 ? "Easy" : "Medium",
      topic: "JavaScript warm-up",
      id: "js-" + name,
      title,
      prompt: "Define " + name + " with one argument. " + task,
      example:
        name +
        "(" +
        JSON.stringify(cases[0][0]) +
        ") → " +
        JSON.stringify(cases[0][1]),
      answer: "const " + name + " = " + fn + ";",
      why,
      cases,
    }))
    .concat(
      jsCore,
      jsAdvanced,
      webLessons,
      javascriptChallenges.map((q, i) => ({
        ...q,
        topic:
          i < 10 ? "Algorithms and collections" : "State machines and graphs",
      })),
    ),
  SQL: sql
    .map<Lesson>(([id, title, prompt, answer, why], i) => ({
      difficulty: i < 5 ? "Easy" : "Medium",
      topic: "SQL warm-up",
      id: "sql-" + id,
      title,
      prompt,
      answer: answer + ";",
      example: schema,
      why,
    }))
    .concat(
      sqlRead,
      sqlWrite,
      sqlChallenges(schema).map((q, i) => ({
        ...q,
        topic: i < 10 ? "Task reports" : "Advanced analytics",
      })),
    ),
};
