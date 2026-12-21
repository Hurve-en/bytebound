import type { Difficulty, Lesson } from "./content";

export const extraSqlTables = [
  [],
  [
    [8, "Run", 1, 3, "Gold"],
    [1, "A", 0, 2, "Red"],
    [5, "Test", 1, 3, "Gold"],
    [3, "Plan", 1, 3, "Red"],
    [10, "Ship", 1, 1, "Gold"],
    [12, "Read", 0, 9, "Gold"],
    [9, "Fix", 1, 3, "Red"],
    [13, "Build", 0, 1, "Gold"],
    [14, "End", 0, 3, "Red"],
    [16, "Test", 1, 8, "Gold"],
  ],
];

// Each pair of examples uses the displayed table and an empty table.
type Query = [Difficulty, string, string, string, string, string, string];
const queries: Query[] = [
  [
    "Easy",
    "caps",
    "Shout the titles",
    "List uppercase task titles by ascending id. Titles use ASCII.",
    "SELECT upper(title) FROM tasks ORDER BY id",
    "upper transforms each title without changing the number of rows.",
    '[["PLAN"],["BUILD"],["TEST"],["SHIP"]]',
  ],
  [
    "Medium",
    "length",
    "Measure titles",
    "List title and length for titles of at least four characters. Sort by length descending then id ascending.",
    "SELECT title, length(title) FROM tasks WHERE length(title)>=4 ORDER BY 2 DESC, id",
    "Filter by character count. ORDER BY 2 sorts by the second output column.",
    '[["Build",5],["Plan",4],["Test",4],["Ship",4]]',
  ],
  [
    "Medium",
    "range",
    "Find midrange tasks",
    "List ids with points from 3 through 7 inclusive, ascending by id.",
    "SELECT id FROM tasks WHERE points BETWEEN 3 AND 7 ORDER BY id",
    "BETWEEN includes both boundaries.",
    "[[1],[3]]",
  ],
  [
    "Medium",
    "labels",
    "Label each task",
    "List id and the text Closed if done is 1, otherwise Open. Sort by id ascending.",
    "SELECT id, CASE WHEN done=1 THEN 'Closed' ELSE 'Open' END FROM tasks ORDER BY id",
    "CASE chooses one label for each row.",
    '[[1,"Closed"],[2,"Open"],[3,"Open"],[4,"Closed"]]',
  ],
  [
    "Medium",
    "runnerUp",
    "Second distinct score",
    "Return one row with the second highest distinct points value. Return no rows if there are fewer than two scores.",
    "SELECT DISTINCT points FROM tasks ORDER BY points DESC LIMIT 1 OFFSET 1",
    "Remove duplicate values before skipping the highest one.",
    "[[5]]",
  ],
  [
    "Medium",
    "remaining",
    "Remaining work",
    "List team and open task count for every team alphabetically. Include teams with zero open tasks.",
    "SELECT team, SUM(done=0) FROM tasks GROUP BY team ORDER BY team",
    "SQLite treats true as 1 in a sum. Filtering first would drop completed teams.",
    '[["Blue",1],["Mint",1]]',
  ],
  [
    "Hard",
    "balance",
    "Compare workload",
    "List team and completed points minus open points. Sort by this difference descending, then team ascending.",
    "SELECT team, SUM(CASE WHEN done=1 THEN points ELSE -points END) FROM tasks GROUP BY team ORDER BY 2 DESC, team",
    "Give each task a sign before summing so teams with only open tasks have a negative or zero balance.",
    '[["Blue",2],["Mint",0]]',
  ],
  [
    "Hard",
    "teamHigh",
    "Team champions",
    "Return id and team for every task tied for its team’s highest points. Sort by team, then id ascending.",
    "SELECT id, team FROM tasks t WHERE points=(SELECT MAX(points) FROM tasks WHERE team=t.team) ORDER BY team,id",
    "A correlated comparison keeps all rows tied at each team maximum.",
    '[[1,"Blue"],[2,"Mint"],[4,"Mint"]]',
  ],
  [
    "Hard",
    "mixed",
    "Mixed progress",
    "List teams with both closed and open tasks in alphabetical order.",
    "SELECT team FROM tasks GROUP BY team HAVING MIN(done)=0 AND MAX(done)=1 ORDER BY team",
    "If a binary flag has both endpoints in a group, both states are present.",
    '[["Blue"],["Mint"]]',
  ],
  [
    "Hard",
    "near",
    "Pair team members",
    "Return pairs of task ids on the same team with a points difference of at most 2. Smaller id first, no self pairs or duplicates. Sort by both ids ascending.",
    "SELECT a.id,b.id FROM tasks a JOIN tasks b ON a.team=b.team AND a.id<b.id WHERE abs(a.points-b.points)<=2 ORDER BY 1,2",
    "Using a strict id comparison removes self matches and mirror pairs.",
    "[[1,3],[2,4]]",
  ],
  [
    "Hard",
    "running",
    "Accumulate team points",
    "Return id and cumulative points within the same team through that id. Sort output by ascending id.",
    "SELECT id, SUM(points) OVER (PARTITION BY team ORDER BY id) FROM tasks ORDER BY id",
    "PARTITION BY resets the running sum for every team. The final sort interleaves teams by id.",
    "[[1,5],[2,8],[3,8],[4,16]]",
  ],
  [
    "Hard",
    "changes",
    "Compare consecutive scores",
    "List id and points minus the prior task’s points within the same team by ascending id. Use NULL for each team’s first difference. Order by id.",
    "SELECT id, points-LAG(points) OVER (PARTITION BY team ORDER BY id) FROM tasks ORDER BY id",
    "LAG reads the previous row within its partition. Subtracting NULL leaves NULL.",
    "[[1,null],[2,null],[3,-2],[4,0]]",
  ],
  [
    "Extreme",
    "ranked",
    "Two best score bands",
    "Return team, id and dense rank for tasks in the top two distinct scores per team. Highest score ranks 1. Keep ties. Sort by team, rank and id ascending.",
    `WITH ranked AS (
  SELECT team,id,DENSE_RANK() OVER (PARTITION BY team ORDER BY points DESC) AS r
  FROM tasks
)
SELECT team,id,r FROM ranked WHERE r<=2 ORDER BY team,r,id`,
    "Rank by points alone so ties share a rank. Apply the id tiebreaker only to the final output.",
    '[["Blue",1,1],["Blue",3,2],["Mint",2,1],["Mint",4,1]]',
  ],
  [
    "Extreme",
    "swing",
    "Largest score jump",
    "For each team with at least two tasks, compare consecutive points by ascending id. Return team, later id and signed change with the greatest absolute size. Prefer the lowest later id on ties. Sort by team.",
    `WITH diffs AS (
  SELECT team,id,points-LAG(points) OVER (PARTITION BY team ORDER BY id) AS delta FROM tasks
), ranked AS (
  SELECT *,ROW_NUMBER() OVER (PARTITION BY team ORDER BY abs(delta) DESC,id) AS r
  FROM diffs WHERE delta IS NOT NULL
)
SELECT team,id,delta FROM ranked WHERE r=1 ORDER BY team`,
    "Find signed differences first. Remove missing neighbors, then rank by magnitude.",
    '[["Blue",3,-2],["Mint",4,0]]',
  ],
  [
    "Extreme",
    "middle",
    "Median per team",
    "Return team and median points by team name ascending. For even counts, average the two middle scores without rounding.",
    `WITH ordered AS (
  SELECT team,points,ROW_NUMBER() OVER (PARTITION BY team ORDER BY points,id) AS i,
         COUNT(*) OVER (PARTITION BY team) AS n FROM tasks
)
SELECT team,AVG(points) FROM ordered WHERE i IN ((n+1)/2,(n+2)/2) GROUP BY team ORDER BY team`,
    "Integer division selects one middle position for odd counts and two for even counts.",
    '[["Blue",4],["Mint",8]]',
  ],
  [
    "Extreme",
    "budget",
    "Stay within budget",
    "For each team take the longest prefix of tasks by ascending id with total points ≤ 10. Points are nonnegative. Return team, number taken and points taken, including zero totals. Sort by team.",
    `WITH totals AS (
  SELECT team,SUM(points) OVER (PARTITION BY team ORDER BY id) AS cost FROM tasks
)
SELECT team,SUM(cost<=10),COALESCE(MAX(cost) FILTER (WHERE cost<=10),0)
FROM totals GROUP BY team ORDER BY team`,
    "Cumulative costs cannot fall. Count qualifying prefixes and keep the greatest affordable cost.",
    '[["Blue",2,8],["Mint",1,8]]',
  ],
  [
    "Extreme",
    "nextClosed",
    "Find the next completion",
    "For every open task return its id and the smallest greater id of a closed task on that team, or NULL when missing. Sort by open task id ascending.",
    `SELECT a.id,MIN(b.id)
FROM tasks a LEFT JOIN tasks b ON b.team=a.team AND b.id>a.id AND b.done=1
WHERE a.done=0 GROUP BY a.id ORDER BY a.id`,
    "Keep the completion filter in the join condition. WHERE would discard open tasks with no successor.",
    "[[2,4],[3,null]]",
  ],
  [
    "Nightmare",
    "runs",
    "Longest completion run",
    "Within each team, sort by ascending id and find the longest consecutive run of closed tasks. Ignore gaps in ids. Break ties by earliest start. Return team, first id and run length ordered by team. Omit teams without closed tasks.",
    `WITH blocks AS (
  SELECT *,SUM(done=0) OVER (PARTITION BY team ORDER BY id) AS block FROM tasks
), runs AS (
  SELECT team,MIN(id) AS first,COUNT(*) AS n FROM blocks WHERE done=1 GROUP BY team,block
), ranked AS (
  SELECT *,ROW_NUMBER() OVER (PARTITION BY team ORDER BY n DESC,first) AS r FROM runs
)
SELECT team,first,n FROM ranked WHERE r=1 ORDER BY team`,
    "Each open task starts a new block. Label all rows before removing open tasks, then measure and rank the remaining runs.",
    '[["Blue",1,1],["Mint",4,1]]',
  ],
  [
    "Nightmare",
    "record",
    "Break a team record",
    "Find strict new highs in each team’s points by ascending id. Exclude each team’s first task and tied scores. Return team, id and amount above the previous all-time high for the largest improvement per team. Prefer earliest id. Omit teams without improvements and sort by team.",
    `WITH gains AS (
  SELECT team,id,points-MAX(points) OVER (
    PARTITION BY team ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
  ) AS gain FROM tasks
), ranked AS (
  SELECT *,ROW_NUMBER() OVER (PARTITION BY team ORDER BY gain DESC,id) AS r FROM gains WHERE gain>0
)
SELECT team,id,gain FROM ranked WHERE r=1 ORDER BY team`,
    "End the running maximum just before the current task. A missing earlier maximum produces NULL, so only positive gains compete.",
    "[]",
  ],
  [
    "Nightmare",
    "audit",
    "Reconstruct team balances",
    "Each team starts at 0. Process tasks by ascending id. A closed task adds its points. An open task subtracts points only if affordable, otherwise skip it and count a rejection. Return team, final balance and number rejected, sorted by team.",
    `WITH RECURSIVE ordered AS (
  SELECT *,ROW_NUMBER() OVER (PARTITION BY team ORDER BY id) AS i FROM tasks
), ledger(team,i,balance,rejected) AS (
  SELECT DISTINCT team,0,0,0 FROM tasks
  UNION ALL
  SELECT l.team,t.i,
    CASE WHEN t.done=1 THEN balance+points WHEN balance>=points THEN balance-points ELSE balance END,
    rejected+(t.done=0 AND balance<points)
  FROM ledger l JOIN ordered t ON t.team=l.team AND t.i=l.i+1
)
SELECT team,balance,rejected FROM ledger l
WHERE i=(SELECT COUNT(*) FROM tasks WHERE team=l.team) ORDER BY team`,
    "Number each team’s tasks before recursion. Each step joins exactly the next row and carries the last accepted balance forward.",
    '[["Blue",2,0],["Mint",8,1]]',
  ],
];

export function sqlChallenges(schema: string): Lesson[] {
  return queries.map(
    ([difficulty, key, title, prompt, query, why, sample]) => ({
      id: "sql-" + key,
      difficulty,
      title,
      prompt,
      answer: query + ";",
      why,
      example: schema + "\nShown rows → " + sample + "\nEmpty table → []",
    }),
  );
}
