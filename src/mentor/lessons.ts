export const concepts = [
  [
    /\b(variables?|assignments?)\b/i,
    "A variable gives a value a name so you can use it later.",
    "In Python, score = 5 gives the name score to 5. What would score + 2 give you?",
    /^(7|seven)$/,
  ],
  [
    /\b(functions?|parameters?|arguments?)\b/i,
    "A function packages a task you can repeat with different inputs.",
    "Imagine double(4) returns 8. What should double(7) return?",
    /^(14|fourteen)$/,
  ],
  [
    /\b(loops?|iteration|for loop)\b/i,
    "A loop repeats an action for each item or while a condition holds.",
    "Imagine printing each name in a list of three names. How many times will print run?",
    /^(3|three)( times)?$/,
  ],
  [
    /\b(dict|dictionaries|dictionary)\b/i,
    "A Python dictionary pairs keys with values. You use the key to look up its value.",
    "If player = {'points': 8}, what does player['points'] give you?",
    /^(8|eight)$/,
  ],
  [
    /\b(lists?|arrays?)\b/i,
    "A list keeps items in order. In Python and JavaScript, the first position is 0.",
    "If colors = ['red', 'blue'], what value is at position 1?",
    /^blue$/,
  ],
  [
    /\b(conditionals?|if statements?)\b/i,
    "A condition chooses which code runs based on whether a test is true.",
    "A door opens if coins >= 5. Would 4 coins open it?",
    /^(no|false|nope)$/,
  ],
  [
    /\b(sql|sqlite|queries|databases?)\b/i,
    "SQL lets you ask questions about tables. SELECT picks columns and WHERE filters rows.",
    "SELECT title FROM tasks WHERE done = 1 returns titles for completed tasks. Which part filters the rows?",
    /^(?:the )?where(?: clause| done = 1)?$/,
  ],
  [
    /\b(js|javascript)\b/i,
    "JavaScript can react to events on a web page, like a button click.",
    "A click runs score += 1. If score starts at 4, what is it after two clicks?",
    /^(6|six)$/,
  ],
  [
    /\b(apis?|http|rest|endpoints?)\b/i,
    "An API defines how programs communicate. In a web API, a client sends a request and a server returns a response.",
    "A task app sends GET /tasks. The server sends back a list. Which part is the response?",
    /^(?:the )?(?:list|server sends back a list|list of tasks)$/,
  ],
  [
    /\b(python)\b/i,
    "Python is a programming language you can use to automate tasks, build servers and analyze data.",
    "In Python, print(3 * 2) displays 6. What would print(3 * 3) display?",
    /^(9|nine)$/,
  ],
  [
    /\brecurs(?:ion|ive)\b/i,
    "Recursion solves a smaller version of the same problem. A base case stops the calls.",
    "A countdown calls itself with n − 1 and stops at zero. Starting at 2, which value stops it?",
    /^(?:0|zero)$/,
  ],
  [
    /\bjson\b/i,
    "JSON is text for exchanging data. Its objects use double-quoted keys, and arrays store ordered values.",
    'In {"score": 7}, what value belongs to the key "score"?',
    /^(?:7|seven)$/,
  ],
  [
    /\b(?:git|commits?)\b/i,
    "Git records versions of a project. A commit saves a snapshot of the changes you staged.",
    "Which Git operation records a snapshot of staged changes, add or commit?",
    /^(?:git )?commit$/,
  ],
  [
    /\b(?:joins?|inner join)\b/i,
    "A SQL JOIN connects rows from tables using a shared value. INNER JOIN keeps only matching pairs.",
    "If just two orders match a single customer, how many rows does their INNER JOIN produce?",
    /^(?:2|two)(?: rows?)?$/,
  ],
  [
    /\bwhile loops?\b/i,
    "A while loop repeats as long as its condition is true. Update the value it checks so it can stop.",
    "Start at 0 and add 1 while the value is below 3. What is the final value?",
    /^(?:3|three)$/,
  ],
  [
    /\b(?:front[ -]?end|back[ -]?end|full[ -]?stack)\b/i,
    "The front end runs the interface you interact with. The back end handles requests and data on a server. Full-stack work connects both.",
    "Which side should enforce access to private records, the front end or back end?",
    /^(?:the )?back[ -]?end$/,
  ],
  [
    /\b(?:status codes?|404|http 200)\b/i,
    "HTTP status codes describe what happened to a request. 200 means success and 404 means the resource wasn’t found.",
    "Which status code means a resource was not found, 200 or 404?",
    /^404$/,
  ],
] as const;
export function checkExample(text: string, index: number) {
  const answer = concepts[index]?.[3];
  if (!answer) return;
  const response = text
    .toLowerCase()
    .replace(
      /^(?:i think (?:it.s )?|the answer is |it (?:returns|prints|outputs) )/,
      "",
    )
    .replace(/[!?.]+$/, "")
    .replace(/^['"]|['"]$/g, "")
    .trim();
  if (answer.test(response)) return true;
  if (
    /^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|yes|no|true|false|red|blue|select|from|request|response)$/.test(
      response,
    )
  )
    return false;
}
