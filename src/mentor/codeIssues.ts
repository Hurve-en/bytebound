const diagnostics: [RegExp, string, string?][] = [
  [
    /\b(?:if|elif|while)\s+[a-z_]\w*\s*=(?!=)[^:]+:/i,
    "A Python condition compares values with ==. A single = assigns a value. Check the comparison before the colon.",
    "python:condition",
  ],
  [
    /\b(?:for\s+\w+\s+in\s+range\([^()]*\)|def\s+\w+\([^()]*\))\s*(?:$|\n|print\(|return\b)/im,
    "That Python header appears to be missing a colon. Put : at the end of the header and indent the body.",
  ],
  [
    /\b(?:IndentationError|expected an indented block)\b/i,
    "Python expects an indented block after the colon. Try four spaces on each line in the block and avoid mixing tabs and spaces.",
    "python:loop",
  ],
  [
    /\b(?:NameError|ReferenceError|is not defined)\b/i,
    "Check the spelling and capitalization of the name in the error. Make sure the assignment runs before you use the name and is in the same scope.",
  ],
  [
    /\b(?:IndexError|list index out of range)\b/i,
    "Check the collection length. Three items have positions 0, 1 and 2. Index 3 would be past the end.",
    "python:list",
  ],
  [
    /\bKeyError\b/i,
    "The dictionary lacks the requested key. Check the exact spelling. If the key is optional, try .get() with a fallback.",
  ],
  [
    /\b(?:ZeroDivisionError|division by zero)\b/i,
    "Check whether the divisor can be zero. Handle that case before dividing.",
  ],
  [
    /\bTypeError\b/i,
    "Check the types on both sides of the failing operation. For instance, adding text to a number in Python raises TypeError. What does the last error line say?",
  ],
  [
    /\b(?:no such column|unknown column)\b/i,
    "Compare the column name with the table schema. If you meant literal text, use single quotes around it.",
  ],
  [
    /\bselect\s+\w+,\s*from\b/i,
    "Remove the trailing comma before FROM. Commas separate selected columns.",
    "sql:filter",
  ],
  [
    /\b(?:const|let|var)\s+\w+\s*=\s*;/,
    "The assignment has no value after =. Add an initial value before the semicolon.",
    "js:output",
  ],
];
export function codeIssue(text: string) {
  const found = diagnostics.find(([pattern]) => pattern.test(text));
  if (!found) return;
  const [, message, topic] = found;
  return { message, topic };
}
