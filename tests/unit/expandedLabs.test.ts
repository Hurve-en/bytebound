import { describe, expect, test } from "vitest";
import initSql from "sql.js";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import variant from "@jitl/quickjs-singlefile-cjs-release-sync";
import { courses, extraSqlTables, rows, schema } from "../../src/labs/content";

describe("expanded practice banks", () => {
  test.each(["JavaScript", "SQL"] as const)(
    "%s has stable IDs and five ratings",
    (language) => {
      const list = courses[language];
      expect(list).toHaveLength(language === "SQL" ? 180 : 200);
      expect(new Set(list.map((q) => q.id)).size).toBe(list.length);
      expect(new Set(list.map((q) => q.difficulty))).toEqual(
        new Set(["Easy", "Medium", "Hard", "Extreme", "Nightmare"]),
      );
    },
  );
  test("QuickJS agrees with each case and distinguishes alternative and broken solutions", async () => {
    const engine = await newQuickJSWASMModuleFromVariant(variant);
    for (const q of courses.JavaScript.slice(-20)) {
      const name = q.id.slice(3);
      const run = (code: string, input: unknown) =>
        engine.evalCode(
          code + "\n;" + name + "(" + JSON.stringify(input) + ")",
        );
      for (const [input, expected] of q.cases!) {
        expect(run(q.answer, input), q.id).toEqual(expected);
      }
      expect(
        q.cases!.some(
          ([, v]) => JSON.stringify(v) !== JSON.stringify(q.cases![0][1]),
        ),
        q.id,
      ).toBe(true);
      if (name === "tags") {
        const alt =
          'function tags(text){return text.toLowerCase().split(",").map(x=>x.trim()).filter(x=>x.length)}';
        for (const [input, expected] of q.cases!)
          expect(run(alt, input)).toEqual(expected);
        expect(run('const tags = s => s.split(",")', " UI, ,SQL ")).not.toEqual(
          ["ui", "sql"],
        );
      }
    }
  });
  test("SQLite examples match the visible and empty tables and tie handling matters", async () => {
    const SQL = await initSql();
    for (const data of [rows, ...extraSqlTables]) {
      const db = new SQL.Database();
      try {
        db.run("CREATE TABLE " + schema);
        for (const row of data)
          db.run("INSERT INTO tasks VALUES (?,?,?,?,?)", row);
        const run = (sql: string) => db.exec(sql)[0]?.values ?? [];
        for (const q of courses.SQL.slice(-20)) {
          const result = run(q.answer);
          if (data === rows)
            expect(q.example, q.id).toContain(
              "Shown rows → " + JSON.stringify(result) + "\n",
            );
          if (!data.length) expect(result, q.id).toEqual([]);
        }
        const champion = courses.SQL.find((q) => q.id === "sql-teamHigh")!;
        const expected = run(champion.answer);
        expect(
          run(
            "SELECT id,team FROM (SELECT *, RANK() OVER (PARTITION BY team ORDER BY points DESC) AS r FROM tasks) WHERE r=1 ORDER BY team,id",
          ),
        ).toEqual(expected);
        if (data === rows)
          expect(
            run("SELECT id,team FROM tasks GROUP BY team ORDER BY team,id"),
          ).not.toEqual(expected);
      } finally {
        db.close();
      }
    }
  });
});
