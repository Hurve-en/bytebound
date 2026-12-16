import { test, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
test("Postgres isolates players, rejects stale writes and deduplicates attempts", async () => {
  const db = new PGlite();
  const a = "00000000-0000-0000-0000-000000000001",
    b = a.slice(0, -1) + "2";
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
 create table auth.users(id uuid primary key);
 insert into auth.users values ('${a}'),('${b}');
 create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$;
 grant usage on schema auth to authenticated;`);
    await db.exec(
      readFileSync("supabase/migrations/202612160001_progress.sql", "utf8"),
    );
    await db.exec(`set role authenticated;set app.uid='${a}'`);
    const save = async (n: number) =>
      (
        await db.query(
          `select public.sync_progress(${n},'{"version":2,"done":{}}',auth.uid()) as rev`,
        )
      ).rows;
    expect(await save(0)).toEqual([{ rev: 1 }]);
    expect(await save(1)).toEqual([{ rev: 2 }]);
    expect(await save(1)).toEqual([{ rev: 0 }]);
    for (let i = 0; i < 2; i++)
      await db.query(
        `select public.record_attempts('[{"id":"${a}","exercise":"intro","version":1,"variant":"learn","passed":true,"occurred_at":"2026-12-16T00:00:00Z"}]',auth.uid())`,
      );
    expect((await db.query("select * from public.attempts")).rows).toHaveLength(
      1,
    );
    await db.exec(`set app.uid='${b}'`);
    for (const table of ["player_saves", "attempts"]) {
      expect((await db.query("select * from public." + table)).rows).toEqual(
        [],
      );
      await expect(db.exec("delete from public." + table)).rejects.toThrow();
    }
    expect(await save(0)).toEqual([{ rev: 1 }]);
    await db.exec("set role anon");
    await expect(save(0)).rejects.toThrow();
  } finally {
    await db.close();
  }
}, 30000);
