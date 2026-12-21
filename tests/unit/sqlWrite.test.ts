import init from "sql.js";
import { beforeAll, expect, test } from "vitest";
import { gradeSQL } from "../../src/labs/sqlGrade";
import { sqlWrite } from "../../src/labs/sqlWrite";

let SQL: Awaited<ReturnType<typeof init>>;
beforeAll(async () => {
  SQL = await init();
});
const lesson = (id: string) =>
  sqlWrite.find((q) => q.id === "sql-write-" + id)!;
const check = (id: string, code: string) => gradeSQL(SQL, lesson(id), code);

test("50 write challenges accept reference scripts and reject unchanged state", () => {
  expect(sqlWrite).toHaveLength(50);
  for (const q of sqlWrite) {
    expect(gradeSQL(SQL, q, q.answer), q.id).toBe("");
    expect(gradeSQL(SQL, q, "SELECT 1"), q.id).not.toBe("");
  }
}, 15000);

test("transaction grading observes changes before rollback and savepoint boundaries", () => {
  for (const [id, code] of [
    ["rollback", "BEGIN; DELETE FROM stock WHERE 0; ROLLBACK;"],
    [
      "undo",
      "BEGIN; INSERT INTO log VALUES('start'); SAVEPOINT a; DELETE FROM stock WHERE id=1; ROLLBACK TO a; RELEASE a; END;",
    ],
    [
      "cancelBatch",
      "BEGIN;SAVEPOINT s;UPDATE stock SET qty=qty;RELEASE s;ROLLBACK;",
    ],
    [
      "cancelBatch",
      "BEGIN;SAVEPOINT s;RELEASE s;UPDATE stock SET qty=9;ROLLBACK;",
    ],
    [
      "commit",
      "BEGIN; COMMIT; UPDATE stock SET qty=qty+2; INSERT INTO log VALUES('received');",
    ],
    [
      "release",
      "BEGIN;SAVEPOINT s;RELEASE s;UPDATE stock SET qty=qty+1;INSERT INTO log VALUES('done');COMMIT;",
    ],
    [
      "nested",
      lesson("nested").answer.replace(
        "DELETE FROM stock",
        "DELETE FROM stock WHERE 0",
      ),
    ],
  ])
    expect(check(id, code), id).not.toBe("");
});
test("equivalent transaction styles preserve progress", () => {
  expect(
    check(
      "undo",
      `-- one outer transaction
    begin immediate transaction;
    insert into log(note) select 'start';
    savepoint keep_log;
    delete from stock where id is not null;
    rollback transaction to savepoint keep_log;
    end transaction;`,
    ),
  ).toBe("");
  expect(
    check(
      "recover",
      lesson("recover").answer.replace(
        "ROLLBACK TO s;",
        "ROLLBACK TO s; RELEASE s;",
      ),
    ),
  ).toBe("");
  expect(
    check(
      "commit",
      "BEGIN; INSERT INTO log VALUES('received'); UPDATE stock SET qty=2+qty; END;",
    ),
  ).toBe("");
});
test("inventory fixtures distinguish zero stock, ties, filter mistakes and non-equivalent constraints", () => {
  for (const [id, code] of [
    ["sell", "UPDATE stock SET qty=qty-1 WHERE name='Pen'"],
    [
      "champ",
      "UPDATE stock SET qty=qty+1 WHERE id=(SELECT id FROM stock ORDER BY qty DESC LIMIT 1)",
    ],
    ["removeOne", "DELETE FROM stock WHERE qty=(SELECT MIN(qty) FROM stock)"],
    ["swap", lesson("swap").answer + "UPDATE stock SET qty=qty;"],
    ["check", "CREATE TABLE counts(qty INTEGER NOT NULL)"],
    ["partial", "CREATE INDEX available ON stock(name)"],
    [
      "insert",
      "CREATE TRIGGER added AFTER INSERT ON stock BEGIN SELECT 1; END;",
    ],
  ])
    expect(check(id, code), id).not.toBe("");
});

test("accept reversed partial predicates and require specified trigger timing", () => {
  expect(
    check("partial", "CREATE INDEX available ON stock(name) WHERE 0 < qty;"),
  ).toBe("");
  expect(
    check("insert", lesson("insert").answer.replace("AFTER", "BEFORE")),
  ).not.toBe("");
});
