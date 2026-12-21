import { test, expect } from "vitest";
import initSql from "sql.js";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import variant from "@jitl/quickjs-singlefile-cjs-release-sync";
import { gradeJS } from "../../src/labs/jsGrade";
import { gradeSQL } from "../../src/labs/sqlGrade";
import { guides } from "../../src/labs/topicGuide";
import { courses } from "../../src/labs/content";

test("every topic has ten unique challenges", () => {
  for (const bank of Object.values(courses)) {
    const topics = new Set(bank.map((q) => q.topic));
    expect(topics.has(undefined)).toBe(false);
    for (const topic of topics) {
      expect(guides[topic!], topic).toBeTruthy();
      expect(
        bank.filter((q) => q.topic === topic),
        topic,
      ).toHaveLength(10);
    }
  }
});
test("JavaScript runs every case in QuickJS, including modules, browser simulations and async jobs", async () => {
  const engine = await newQuickJSWASMModuleFromVariant(variant);
  for (const q of courses.JavaScript) {
    try {
      expect(gradeJS(engine, q, q.answer), q.id).toBe("");
    } catch (e) {
      throw Error(q.id + ": " + String(e));
    }
    const bad =
      (q.moduleSource ? "export " : "") +
      "const " +
      q.id.slice(3) +
      "=" +
      (q.asynchronous ? "async " : "") +
      "()=>false;";
    let accepted = false;
    try {
      accepted = gradeJS(engine, q, bad) === "";
    } catch {}
    expect(accepted, q.id).toBe(false);
  }
}, 30000);
test("every SQLite reference passes the production grader and rejects a constant", async () => {
  const sql = await initSql();
  for (const q of courses.SQL) {
    try {
      expect(gradeSQL(sql, q, q.answer), q.id).toBe("");
      expect(gradeSQL(sql, q, "SELECT 'incorrect'"), q.id).not.toBe("");
    } catch (e) {
      throw Error(q.id + ": " + String(e));
    }
  }
}, 30000);

test("allow alternative code and reject unresolved work and missing exports", async () => {
  const engine = await newQuickJSWASMModuleFromVariant(variant);
  const task = (id: string) =>
    courses.JavaScript.find((q) => q.id === "js-" + id)!;
  expect(
    gradeJS(
      engine,
      task("renderLabel"),
      'function renderLabel(input){ const el=document.getElementById("app");el.textContent=input.trim(); }',
    ),
  ).toBe("");
  expect(
    gradeJS(
      engine,
      task("taxed"),
      'import {fee as cost} from "tools"; export function taxed(value){return cost+value}',
    ),
  ).toBe("");
  expect(() => gradeJS(engine, task("taxed"), "const taxed=x=>x+3")).toThrow();
  expect(() =>
    gradeJS(
      engine,
      task("httpStatus"),
      "const httpStatus=()=>new Promise(()=>{})",
    ),
  ).toThrow(/settled/);
  expect(() =>
    gradeJS(
      engine,
      task("fetchName"),
      'async function fetchName(){return "Ada"}',
    ),
  ).toThrow(/fetch/);
});
