import { jsTopic, type JSRow } from "./author";
import type { Lesson } from "./content";

// These API doubles run inside QuickJS. No host document, storage or network is exposed.
export const browserSetup = `
class Element {
  constructor(){
    this.children=[];this.textContent="";this.value="";this.dataset={};this.attrs={};
    this.listeners=new Map();this.disabled=false;
    const names=new Set();
    this.classList={add:n=>names.add(n),remove:n=>names.delete(n),contains:n=>names.has(n),
      toggle:n=>names.has(n)?!names.delete(n):!!names.add(n)};
  }
  appendChild(child){this.children.push(child);return child}
  append(...nodes){this.children.push(...nodes)}
  setAttribute(name,v){this.attrs[name]=String(v)}
  getAttribute(name){return this.attrs[name]??null}
  addEventListener(type,fn,options){this.listeners.set(type,{fn,once:options?.once})}
  removeEventListener(type,fn){if(this.listeners.get(type)?.fn===fn)this.listeners.delete(type)}
  click(){const l=this.listeners.get("click");if(l){if(l.once)this.listeners.delete("click");l.fn({target:this,currentTarget:this})}}
}
const el=new Element();
const document={getElementById:id=>id==="app"?el:null,querySelector:q=>q==="#app"?el:null,createElement:()=>new Element()};
const data=new Map();
const localStorage={setItem:(k,v)=>data.set(k,String(v)),getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k),clear:()=>data.clear()};
`;

type WebRow = [
  string,
  string,
  string,
  string,
  string,
  string,
  ...[unknown, unknown][],
];
function dom(rows: WebRow[]): Lesson[] {
  return rows.map(([name, title, prompt, fn, inspect, why, ...cases], i) => {
    const [lesson] = jsTopic("DOM and events", [
      [name, i < 4 ? "Medium" : "Hard", title, prompt, fn, why, ...cases],
    ]);
    return {
      ...lesson,
      inspect,
      prompt:
        lesson.prompt +
        " Use the simulated #app element. We check its state, ignoring the return value.",
      example: lesson.example.replaceAll(" → ", " → observed "),
    };
  });
}
export const webLessons: Lesson[] = [
  ...dom([
    [
      "renderLabel",
      "Render a title",
      "Set #app textContent to the trimmed input string.",
      's=>{document.querySelector("#app").textContent=s.trim()}',
      "el.textContent",
      "textContent treats angle brackets as text.",
      [" Ada ", "Ada"],
      ["<a>", "<a>"],
      ["  ", ""],
    ],
    [
      "setCounter",
      "Write a data attribute",
      "Set #app.dataset.count to the input number as text.",
      'n=>{document.getElementById("app").dataset.count=String(n)}',
      "el.dataset.count",
      "Dataset entries hold strings.",
      [0, "0"],
      [14, "14"],
      [-1, "-1"],
    ],
    [
      "toggleBusy",
      "Label loading state",
      "Set the aria-busy attribute to true for positive pending counts and false otherwise.",
      'b=>document.querySelector("#app").setAttribute("aria-busy",String(b>0))',
      'el.getAttribute("aria-busy")',
      "An ARIA attribute communicates state to assistive technology.",
      [1, "true"],
      [0, "false"],
      [3, "true"],
    ],
    [
      "lockForm",
      "Prevent blank submissions",
      "Set disabled to true if the input string is blank after trimming, false otherwise.",
      's=>{document.querySelector("#app").disabled=!s.trim()}',
      "el.disabled",
      "Convert the trimmed string to a boolean by negating it.",
      [" ", true],
      ["OK", false],
      ["0", false],
    ],
    [
      "applyAccent",
      "Style by score",
      "Add the class pass for scores at least 70. The element starts with no classes.",
      'n=>{if(n>=70)document.querySelector("#app").classList.add("pass")}',
      'el.classList.contains("pass")',
      "Use a class to keep styling independent of business logic.",
      [69, false],
      [70, true],
      [91, true],
    ],
    [
      "makeList",
      "Append list items",
      "Create an li for each input string, set its textContent and append it to #app. We read child texts in order.",
      'items=>{for(const s of items){const li=document.createElement("li");li.textContent=s;document.querySelector("#app").appendChild(li)}}',
      "el.children.map(c=>c.textContent)",
      "Each item needs its own node.",
      [
        ["a", "b"],
        ["a", "b"],
      ],
      [[], []],
      [
        ["x", "x"],
        ["x", "x"],
      ],
    ],
    [
      "onPress",
      "Bind a click",
      "Start with empty text. On click, set textContent to the input string. We read before and after one click.",
      's=>{const e=document.querySelector("#app");e.addEventListener("click",()=>{e.textContent=s})}',
      "[el.textContent,(el.click(),el.textContent)]",
      "A listener defers the assignment until a click.",
      ["Ready", ["", "Ready"]],
      ["0", ["", "0"]],
      ["go", ["", "go"]],
    ],
    [
      "countPress",
      "Remember clicks",
      "Set textContent to the initial integer as text and increment it on each click. We read initially and after two clicks.",
      'n=>{const e=document.querySelector("#app");e.textContent=String(n);e.addEventListener("click",()=>{e.textContent=String(++n)})}',
      "[el.textContent,(el.click(),el.click(),el.textContent)]",
      "The listener closes over the current count.",
      [0, ["0", "2"]],
      [5, ["5", "7"]],
      [-2, ["-2", "0"]],
    ],
    [
      "onceOnly",
      "Handle a single click",
      "Append the input text to textContent on the first click only. We read initially and after two clicks. The simulator supports {once:true}.",
      's=>{const e=document.querySelector("#app");e.addEventListener("click",()=>{e.textContent+=s},{once:true})}',
      "[el.textContent,(el.click(),el.click(),el.textContent)]",
      "A once listener is removed before its callback executes.",
      ["a", ["", "a"]],
      ["go", ["", "go"]],
      ["*", ["", "*"]],
    ],
    [
      "clickSwitch",
      "Toggle a class",
      "If the input is truthy, add active initially. Toggle active on each click. We check classList.contains before and after a click.",
      'b=>{const e=document.querySelector("#app");if(b)e.classList.add("active");e.addEventListener("click",()=>e.classList.toggle("active"))}',
      '[el.classList.contains("active"),(el.click(),el.classList.contains("active"))]',
      "toggle adds a missing class and removes an existing one.",
      [true, [true, false]],
      [false, [false, true]],
      [1, [true, false]],
    ],
  ]),
];

const storage: WebRow[] = [
  [
    "saveNick",
    "Save a nickname",
    "Write the trimmed input to localStorage key nick.",
    's=>localStorage.setItem("nick",s.trim())',
    'localStorage.getItem("nick")',
    "Trim before saving to avoid preserving padding.",
    [" Jo ", "Jo"],
    ["X", "X"],
    ["   ", ""],
  ],
  [
    "saveCount",
    "Remember a count",
    "Store the input integer under count as text.",
    'n=>localStorage.setItem("count",n)',
    'localStorage.getItem("count")',
    "Web storage converts numbers to strings.",
    [3, "3"],
    [0, "0"],
    [12, "12"],
  ],
  [
    "storeList",
    "Serialize a list",
    "Save the input array as compact JSON under list.",
    'xs=>localStorage.setItem("list",JSON.stringify(xs))',
    'localStorage.getItem("list")',
    "JSON preserves numbers and array boundaries.",
    [[1, 2], "[1,2]"],
    [[], "[]"],
    [[0], "[0]"],
  ],
  [
    "dropDraft",
    "Clear only the draft",
    "Given a string, store it under draft and backup. Then remove draft. We read draft and backup.",
    's=>{localStorage.setItem("draft",s);localStorage.setItem("backup",s);localStorage.removeItem("draft")}',
    '[localStorage.getItem("draft"),localStorage.getItem("backup")]',
    "removeItem preserves unrelated keys.",
    ["x", [null, "x"]],
    ["old", [null, "old"]],
    ["", [null, ""]],
  ],
  [
    "countVisits",
    "Count visits",
    "Given a list of page names, count visits in storage using each name as its key. We read the stored counts in input order.",
    "xs=>{for(const k of xs)localStorage.setItem(k,Number(localStorage.getItem(k)??0)+1)}",
    "input.map(k=>localStorage.getItem(k))",
    "Read the stored string as a number before adding.",
    [
      ["a", "a"],
      ["2", "2"],
    ],
    [
      ["a", "b", "b"],
      ["1", "2", "2"],
    ],
    [[], []],
  ],
];
for (const [name, title, prompt, fn, inspect, why, ...cases] of storage) {
  const [q] = jsTopic("Storage and Fetch", [
    [name, "Medium", title, prompt, fn, why, ...cases],
  ]);
  webLessons.push({
    ...q,
    browser: true,
    inspect,
    prompt:
      q.prompt +
      " Use the simulated localStorage. We check final storage, ignoring the return value.",
    example: q.example.replaceAll(" → ", " → observed "),
  });
}

const replies: [unknown, unknown][] = [
  [[200, { name: "Ada", items: [2, 4] }], null],
  [[404, { name: "Missing", items: [] }], null],
  [[201, { name: "Bea", items: [8] }], null],
];
const network: [string, string, string, string, string, unknown[]][] = [
  [
    "httpStatus",
    "Read the response status",
    "Return the HTTP status.",
    "async url=>(await fetch(url)).status",
    "status is numeric, unlike the boolean ok field.",
    [200, 404, 201],
  ],
  [
    "isSuccess",
    "Accept every 2xx",
    "Return whether the request succeeded.",
    "async url=>(await fetch(url)).ok",
    "ok includes 201 as well as 200.",
    [true, false, true],
  ],
  [
    "fetchName",
    "Read JSON",
    "Return the name from the JSON body, even on an HTTP error.",
    "async url=>(await (await fetch(url)).json()).name",
    "Reading the body is a second asynchronous operation.",
    ["Ada", "Missing", "Bea"],
  ],
  [
    "safeItems",
    "Handle an HTTP error",
    "Return the body’s items array on success and null otherwise.",
    "async url=>{const r=await fetch(url);return r.ok?(await r.json()).items:null}",
    "HTTP failures still resolve fetch. Check ok before parsing.",
    [[2, 4], null, [8]],
  ],
  [
    "sumRemote",
    "Aggregate a response",
    "Return the sum of body.items on success and -1 otherwise.",
    "async url=>{const r=await fetch(url);if(!r.ok)return -1;const body=await r.json();return body.items.reduce((a,b)=>a+b,0)}",
    "Reduce the decoded items only after checking status.",
    [6, -1, 8],
  ],
];
for (const [name, title, prompt, fn, why, expected] of network) {
  const [q] = jsTopic("Storage and Fetch", [
    [
      name,
      "Hard",
      title,
      prompt,
      fn,
      why,
      ...replies.map(([input], i): [unknown, unknown] => [input, expected[i]]),
    ],
  ]);
  webLessons.push({
    ...q,
    browser: true,
    prompt:
      q.prompt +
      ' Your argument is the URL "/data". Call simulated fetch(url). Examples show [status, JSON body] → resolved value.',
    example: q
      .cases!.slice(0, 2)
      .map(([v, r]) => JSON.stringify(v) + " → " + JSON.stringify(r))
      .join("\n"),
  });
}

type ModuleRow = [
  string,
  string,
  string,
  string,
  string,
  string,
  ...[unknown, unknown][],
];
const modules: ModuleRow[] = [
  [
    "taxed",
    "Import a constant",
    "Add the exported fee to the input number.",
    "export const fee=3;",
    "import {fee} from 'tools'; export const taxed=n=>n+fee;",
    "Braces select a named export.",
    [5, 8],
    [0, 3],
    [-1, 2],
  ],
  [
    "heading",
    "Use a default export",
    "Apply the default formatter to the input text.",
    "export default s=>s.trim().toUpperCase();",
    "import format from 'tools'; export const heading=s=>format(s);",
    "A default import can be named locally.",
    [" hi ", "HI"],
    ["Hello", "HELLO"],
    [" ", ""],
  ],
  [
    "plusOne",
    "Alias a function",
    "Call inc with the given number. Import it as step.",
    "export const inc=x=>x+1;",
    "import {inc as step} from 'tools'; export const plusOne=x=>step(x);",
    "An alias avoids conflicting local names.",
    [2, 3],
    [0, 1],
    [-1, 0],
  ],
  [
    "toSeconds",
    "Compose named exports",
    "Convert minutes to seconds with the supplied scale and times.",
    "export const scale=60,times=(a,b)=>a*b;",
    "import {times,scale} from 'tools'; export const toSeconds=n=>times(n,scale);",
    "One import may list multiple names.",
    [1, 60],
    [2, 120],
    [0, 0],
  ],
  [
    "priceBand",
    "Namespace import",
    "Use a namespace to return true for numbers inside the inclusive range.",
    "export const low=2,high=8;",
    "import * as bounds from 'tools'; export const priceBand=n=>n>=bounds.low&&n<=bounds.high;",
    "The namespace exposes every named binding.",
    [2, true],
    [9, false],
    [8, true],
    [1, false],
  ],
  [
    "packLabel",
    "Mix import styles",
    "Trim the input string with the default export from tools. Return the named prefix followed by the trimmed text.",
    "export const prefix='ID-'; export default s=>s.trim();",
    "import clean,{prefix} from 'tools'; export const packLabel=s=>prefix+clean(s);",
    "Combine default and named imports in one statement.",
    [" A ", "ID-A"],
    ["", "ID-"],
    ["3", "ID-3"],
  ],
  [
    "formatRows",
    "Import a callback",
    "Apply the default formatter to every input number.",
    "export default n=>'#'+n;",
    "import tag from 'tools'; export const formatRows=rows=>rows.map(tag);",
    "Imported functions can be passed as callbacks.",
    [
      [1, 2],
      ["#1", "#2"],
    ],
    [[], []],
    [[0], ["#0"]],
  ],
  [
    "useCounter",
    "Observe a live binding",
    "Call tick once per item in the array and return the updated count. Each test starts fresh.",
    "export let count=0; export function tick(){count++}",
    "import {tick,count} from 'tools'; export function useCounter(xs){xs.forEach(tick);return count}",
    "The imported count reflects changes made inside the source module.",
    [[2, 3], 2],
    [[], 0],
    [[8], 1],
  ],
  [
    "fromFactory",
    "Configure a factory",
    "Create a function that multiplies by the input number and call it with 4.",
    "export default factor=>x=>factor*x;",
    "import scale from 'tools'; export const fromFactory=n=>scale(n)(4);",
    "A module can provide a factory that captures configuration.",
    [3, 12],
    [0, 0],
    [-1, -4],
  ],
  [
    "makePoint",
    "Import a class",
    "Construct a Point with the input [x,y] and return its sum getter.",
    "export class Point {constructor(x,y){this.x=x;this.y=y} get sum(){return this.x+this.y}}",
    "import {Point} from 'tools'; export const makePoint=xy=>new Point(...xy).sum;",
    "A named class export exposes the constructor. A getter is read as a property.",
    [[1, 2], 3],
    [[0, 0], 0],
    [[-3, 2], -1],
  ],
];
for (const [
  name,
  title,
  prompt,
  moduleSource,
  answer,
  why,
  ...cases
] of modules) {
  const [q] = jsTopic("ES modules", [
    [name, "Hard", title, prompt, "", why, ...cases],
  ]);
  webLessons.push({
    ...q,
    moduleSource,
    answer,
    prompt:
      q.prompt +
      " Export " +
      name +
      " as a named function. The grader checks your export and its behavior.",
    example: "Provided module 'tools'\n" + moduleSource + "\n" + q.example,
  });
}
