import {
  newQuickJSWASMModuleFromVariant,
  shouldInterruptAfterDeadline,
} from "quickjs-emscripten-core";
import variant from "@jitl/quickjs-singlefile-cjs-release-sync";
import initSql from "sql.js/dist/sql-wasm-inline.js";
import { rows, schema, type Lesson } from "./content";

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
async function javascript(q: Lesson, code: string) {
  const engine = await newQuickJSWASMModuleFromVariant(variant);
  const name = q.id.slice(3);
  for (const [input, expected] of q.cases!) {
    const output = engine.evalCode(
      code + "\n;" + name + "(" + JSON.stringify(input) + ")",
      {
        memoryLimitBytes: 8388608,
        shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 600),
      },
    );
    if (!same(output, expected))
      return (
        name +
        "(" +
        JSON.stringify(input) +
        ") returned " +
        String(JSON.stringify(output)).slice(0, 120) +
        ". Expected " +
        JSON.stringify(expected) +
        "."
      );
  }
  return "";
}
async function sqlite(q: Lesson, code: string) {
  if (
    !/^\s*(select|with)\b/i.test(code) ||
    code.trim().replace(/;$/, "").includes(";")
  )
    return "Write one SELECT query.";
  const SQL = await initSql();
  for (const data of [
    rows,
    [
      [5, "Code", 1, 7, "Red"],
      [3, "Read", 0, 9, "Gold"],
      [2, "Play", 1, 1, "Red"],
    ],
    [[7, "Rest", 1, 0, "Sun"]],
  ]) {
    const db = new SQL.Database();
    try {
      db.run("CREATE TABLE " + schema);
      for (const row of data)
        db.run("INSERT INTO tasks VALUES (?,?,?,?,?)", row);
      db.run("PRAGMA query_only = ON");
      const expected = db.exec(q.answer)[0]?.values ?? [];
      const actual = db.exec(code)[0]?.values ?? [];
      if (!same(actual, expected))
        return data === rows
          ? "Your rows: " +
              JSON.stringify(actual).slice(0, 140) +
              " · Expected: " +
              JSON.stringify(expected)
          : "The example passes, but another table differs. Check ties, filters and empty results.";
    } finally {
      db.close();
    }
  }
  return "";
}
self.onmessage = async ({ data: { lesson, code } }) => {
  try {
    const message = await (lesson.cases ? javascript : sqlite)(lesson, code);
    self.postMessage({
      ok: !message,
      message: message || "All checks passed.",
    });
  } catch (e) {
    self.postMessage({
      ok: false,
      message: String((e as Error)?.message || e).slice(0, 250),
    });
  }
};
