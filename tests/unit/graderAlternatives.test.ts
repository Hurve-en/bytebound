import { expect, test } from "vitest";
import initSql from "sql.js";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import variant from "@jitl/quickjs-singlefile-cjs-release-sync";
import { courses } from "../../src/labs/content";
import { gradeSQL } from "../../src/labs/sqlGrade";
import { gradeJS } from "../../src/labs/jsGrade";

test("SQL comments and quoted punctuation are distinct from extra statements", async () => {
  const sql = await initSql();
  const titles = courses.SQL.find((q) => q.id === "sql-titles")!;
  const check = (code: string) => gradeSQL(sql, titles, code);
  const query = "SELECT t.title AS 'name; label' FROM tasks t ORDER BY t.id";
  expect(check("-- list titles; in order\n" + query + "; /* done */")).toBe("");
  expect(check(query + "; -- second query\nSELECT 1")).toMatch(/one SELECT/);
  expect(check(query + "; PRAGMA schema_version")).toMatch(/ordinary SQL/);
  expect(check("SELECT id FROM tasks ORDER BY id")).toMatch(/Expected/);
});

test("the JS grader distinguishes missing values from explicit JSON null", async () => {
  const engine = await newQuickJSWASMModuleFromVariant(variant);
  const task = courses.JavaScript.find((q) => q.id === "js-parseStatus")!;
  const check = (value: string) =>
    gradeJS(
      engine,
      task,
      "function parseStatus(raw){try{return [true,JSON.parse(raw)]}catch{return [false," +
        value +
        "]}}",
    );
  expect(check("null")).toBe("");
  for (const wrong of ["undefined", "NaN", "Infinity"]) {
    expect(() => check(wrong)).toThrow(/null/);
  }
  expect(() => gradeJS(engine, task, "async function parseStatus(){}")).toThrow(
    /synchronous/,
  );
});
