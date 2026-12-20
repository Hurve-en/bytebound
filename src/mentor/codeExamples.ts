type Example = readonly [
  code: string,
  introduction: string,
  walkthrough: string,
];
export const examples: Record<string, Example> = {
  "python:loop": [
    "for n in range(1, 4):\n    print(n)",
    "This Python loop prints 1, 2 and 3. What would happen if you changed 4 to 6?",
    "range starts at 1 and stops before 4. Each time through the loop, n holds the next number. The indented line prints that number.",
  ],
  "js:loop": [
    "for (let n = 1; n < 4; n++) {\n  console.log(n);\n}",
    "This JavaScript loop prints 1, 2 and 3. Can you make it include 4?",
    "Start n at 1. Check n < 4 before each pass. Log n, then increase it by 1. When n reaches 4, the loop stops.",
  ],
  "python:function": [
    "def add(a, b):\n    return a + b\n\nprint(add(2, 3))",
    "This Python function adds two numbers. It returns 5 for the inputs 2 and 3.",
    "def names the function and its two parameters. return sends the sum back to the caller. The last line calls add and prints the returned value.",
  ],
  "js:function": [
    "function add(a, b) {\n  return a + b;\n}\nconsole.log(add(2, 3));",
    "This JavaScript function adds two numbers. Try changing one argument.",
    "The function receives 2 and 3 as a and b. It returns their sum, 5. console.log displays that value.",
  ],
  "python:list": [
    "scores = [5, 7]\nscores.append(9)\nprint(scores[0])",
    "This list keeps three scores and prints the first one. Which index gives you 9?",
    "The list starts with two scores. append puts 9 at the end. Positions start at 0, so scores[0] is 5 and scores[2] is 9.",
  ],
  "js:list": [
    "const scores = [5, 7];\nscores.push(9);\nconsole.log(scores[0]);",
    "This array keeps three scores and logs the first one. Which index gives you 9?",
    "push adds 9 at the end. The first position is 0, so scores[0] gives 5 and scores[2] gives 9.",
  ],
  "python:condition": [
    "score = 8\nif score >= 7:\n    print('Pass')\nelse:\n    print('Retry')",
    "This Python example checks a score. Try 6 and then 7.",
    "At 8 the test is true, so Python prints Pass. At 6 it prints Retry. The equal sign in >= includes 7.",
  ],
  "js:condition": [
    "const score = 8;\nif (score >= 7) {\n  console.log('Pass');\n} else {\n  console.log('Retry');\n}",
    "This JavaScript example checks a score. Try 6 and then 7.",
    "The test selects the first block for 7 or more. A lower score runs the else block.",
  ],
  "python:output": [
    "name = 'Byte'\nprint('Hello', name)",
    "In Python, print displays Hello Byte. Try changing the name.",
    "The first line stores text in name. print separates its two arguments with a space.",
  ],
  "js:output": [
    "const name = 'Byte';\nconsole.log('Hello', name);",
    "JavaScript uses console.log to display Hello Byte.",
    "The first line binds the name to text. The second line sends the greeting and the value to the console.",
  ],
  "sql:filter": [
    "SELECT title\nFROM tasks\nWHERE done = 1\nORDER BY title;",
    "This SQL query lists completed task titles alphabetically. It assumes a tasks table with a numeric done flag.",
    "FROM chooses the table. WHERE keeps completed rows. SELECT returns only the title. ORDER BY sorts those titles.",
  ],
  "sql:group": [
    "SELECT done, COUNT(*) AS total\nFROM tasks\nGROUP BY done;",
    "This SQL query counts tasks for each value of done. Try it with 0 for open and 1 for complete.",
    "GROUP BY gathers matching rows. COUNT(*) counts rows in each group. AS gives the result the column name total.",
  ],
  "sql:join": [
    "SELECT tasks.title, users.name\nFROM tasks\nJOIN users ON users.id = tasks.user_id;",
    "This SQL query pairs tasks with their owners. It assumes tasks.user_id refers to users.id.",
    "JOIN matches each task to a user with the same ID. Unmatched tasks drop out. SELECT returns the task title and owner name.",
  ],
  "python:api": [
    "import json\n\nbody = '{\"title\": \"Learn SQL\"}'\ntask = json.loads(body)\nprint(task['title'])",
    "Here’s a simulated API response in Python. It reads the task title without making a network request.",
    "body is JSON text. json.loads converts it to a dictionary. The title key gives you Learn SQL.",
  ],
  "js:api": [
    'const body = \'{"title": "Learn SQL"}\';\nconst task = JSON.parse(body);\nconsole.log(task.title);',
    "Here’s a simulated API response in JavaScript. It reads the task title without a network request.",
    "The body is JSON text. JSON.parse converts it into an object. task.title reads the title field.",
  ],
};
