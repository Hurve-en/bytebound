import type { Database, SqlJsStatic } from "sql.js";
import { rows, extraSqlTables, schema, type Lesson } from "./content";
import { relational } from "./relational";
import { stockInputs, stockSchema, probes } from "./sqlWrite";

const values = (db: Database, sql: string) => db.exec(sql)[0]?.values ?? [];
const taskTables = [
  rows,
  ...extraSqlTables,
  [
    [5, "Code", 1, 7, "Red"],
    [3, "Read", 0, 9, "Gold"],
    [2, "Play", 1, 1, "Red"],
  ],
  [[7, "Rest", 1, 0, "Sun"]],
];

function snapshot(db: Database) {
  const objects = values(
    db,
    "SELECT type,name,tbl_name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name",
  );
  return objects.map(([kind, name, target, definition]) => {
    const key = '"' + String(name).replaceAll('"', '""') + '"';
    if (kind === "trigger") {
      const timing =
        stripComments(String(definition))
          .split(/\bON\b/i)[0]
          .match(/\b(BEFORE|AFTER)\b/i)?.[1]
          .toUpperCase() ?? "BEFORE";
      return [
        kind,
        name,
        target,
        name === "added" || name === "removed" ? timing : null,
      ];
    }
    if (kind === "index") {
      const sql = stripComments(String(definition))
        .toLowerCase()
        .replace(/[\s"`\[\]()]/g, "");
      return [
        kind,
        name,
        target,
        /^createunique/.test(sql),
        values(db, "PRAGMA index_xinfo(" + key + ")"),
        sql.split("where")[1]?.replace(/^0<qty$/, "qty>0"),
      ];
    }
    const data = values(
      db,
      "SELECT * FROM " +
        key +
        (name === "log" || name === "categories"
          ? " ORDER BY rowid"
          : " ORDER BY 1"),
    );
    if (kind === "view")
      return [
        kind,
        name,
        values(db, "PRAGMA table_info(" + key + ")").map((c) => c[1]),
        data,
      ];
    return [
      kind,
      name,
      values(db, "PRAGMA table_info(" + key + ")"),
      values(db, "PRAGMA foreign_key_list(" + key + ")"),
      values(db, "PRAGMA index_list(" + key + ")").map((r) => r.slice(2)),
      data,
    ];
  });
}
const stripComments = (sql: string) =>
  sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, " ").trimStart();

function transaction(db: Database, code: string, id: string) {
  const trace: unknown[] = [];
  let active = false;

  const optionalRelease = id === "sql-write-undo" || id === "sql-write-recover";
  for (const statement of db.iterateStatements(code)) {
    const sql = stripComments(statement.getSQL())
      .replace(/^[;\s]+/, "")
      .toUpperCase();
    const op = sql.match(/^[A-Z]+/)?.[0];
    const boundary =
      op === "END"
        ? "COMMIT"
        : /^ROLLBACK(?:\s+TRANSACTION)?\s+TO\b/.test(sql)
          ? "UNDO"
          : op;
    if (boundary === "BEGIN") {
      if (trace.length) throw Error("Use one transaction.");
      active = true;
    } else if (!active)
      throw Error(
        "Keep all steps between BEGIN and the final COMMIT or ROLLBACK.",
      );
    const tracked =
      ["SAVEPOINT", "UNDO", "RELEASE", "COMMIT", "ROLLBACK"].includes(
        boundary ?? "",
      ) && !(optionalRelease && boundary === "RELEASE");
    if (tracked) trace.push([boundary, snapshot(db)]);
    while (statement.step()) {}
    if (boundary === "UNDO") trace.push(snapshot(db));

    if (boundary === "COMMIT" || boundary === "ROLLBACK") active = false;
  }
  if (!trace.length || active)
    throw Error("Use BEGIN and end your transaction with COMMIT or ROLLBACK.");
  return trace;
}

function outcome(
  SQL: SqlJsStatic,
  setup: string,
  code: string,
  checks: string[],
  q: Lesson,
) {
  const db = new SQL.Database();
  try {
    db.exec("PRAGMA foreign_keys=ON;" + stockSchema + setup);
    const result: unknown[] = [];
    if (q.topic === "Transactions and savepoints")
      result.push(transaction(db, code, q.id));
    else if (q.id === "sql-write-swap") {
      let count = 0;
      for (const statement of db.iterateStatements(code)) {
        count++;
        while (statement.step()) {}
      }
      if (count !== 1) throw Error("Use a single UPDATE statement.");
    } else db.exec(code);
    db.exec("BEGIN; ROLLBACK;");
    result.push(snapshot(db));
    for (const check of checks) {
      let accepted = true;
      try {
        db.exec(check);
      } catch {
        accepted = false;
      }
      result.push([accepted, snapshot(db)]);
    }
    return JSON.stringify(result);
  } finally {
    db.close();
  }
}

function write(SQL: SqlJsStatic, q: Lesson, code: string) {
  const checks = probes.get(q.id)!;
  for (const setup of stockInputs) {
    const expected = outcome(SQL, setup, q.answer, checks, q);
    if (outcome(SQL, setup, code, checks, q) !== expected)
      return "Expected a different database state. " + q.why;
  }
  return "";
}

export function gradeSQL(SQL: SqlJsStatic, q: Lesson, code: string) {
  const syntax = code.replace(
    /'(?:(?:'')|[^'])*'|"(?:(?:"")|[^"])*"|`[^`]*`|\[[^\]]*\]|--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/g,
    (token) => (/^(-|\/)/.test(token) ? " " : token.replaceAll(";", " ")),
  );
  if (/\b(attach|detach|pragma|vacuum|load_extension)\b/i.test(syntax))
    return "Use only the supplied practice tables and ordinary SQL statements.";
  if (q.write) {
    try {
      return write(SQL, q, code);
    } catch (error) {
      return (
        "Expected a valid write. " +
        String((error as Error).message).slice(0, 180)
      );
    }
  }
  if (
    !/^\s*(select|with)\b/i.test(syntax) ||
    syntax.trim().replace(/;$/, "").includes(";")
  )
    return "Write one SELECT query.";
  for (const [i, data] of (q.relational ? relational : taskTables).entries()) {
    const db = new SQL.Database();
    try {
      if (typeof data === "string") db.exec(data);
      else {
        db.run("CREATE TABLE " + schema);
        for (const row of data)
          db.run("INSERT INTO tasks VALUES (?,?,?,?,?)", row);
      }
      db.run("PRAGMA query_only = ON");
      const expected = values(db, q.answer),
        actual = values(db, code);
      if (JSON.stringify(actual) !== JSON.stringify(expected))
        return i === 0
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
