import { test, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { challenges, complete } from "../../src/labs/challenges";
import { emptyLabs, labsSchema } from "../../src/labs/state";
import { award, emptyWallet, walletSchema } from "../../src/wallet/model";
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
    const labs = emptyLabs();
    const game = { xp: 0 };
    const tasks = Object.values(challenges).map((bank) => bank[bank.length - 1]);
    for (const task of tasks) {
      labs.drafts[task.id] = "synthetic draft";
      labs.guided = { ...labs.guided, [task.id]: true };
      complete(labs, task, game);
    }
    const wallet = emptyWallet();
    const { id, difficulty, title } = challenges.Python[0];
    const solve = {
      id,
      difficulty,
      title,
      day: "2026-12-21",
      first: true,
      guided: false,
      xp: complete(labs, challenges.Python[0], game),
    };
    const receipt = award(wallet, solve);
    game.xp += receipt?.parcel?.xp ?? 0;
    const save = async (n: number) =>
      (
        await db.query(
          "select public.sync_progress($1,$2::jsonb,auth.uid()) as rev",
          [n, JSON.stringify({ version: 2, done: {}, labs, game, wallet })],
        )
      ).rows;
    expect(await save(0)).toEqual([{ rev: 1 }]);
    const restored = await db.query<{
      payload: { labs: unknown; game: typeof game; wallet: unknown };
    }>("select payload from public.player_saves");
    const { payload } = restored.rows[0];
    const recovered = labsSchema.parse(payload.labs);
    expect(recovered).toEqual(labs);
    const balance = walletSchema.parse(payload.wallet);
    expect(balance).toMatchObject({
      coins: 20,
      days: 1,
      history: [{ title, coins: 20, xp: 25, parcel: { index: 1 } }],
    });
    expect(complete(recovered, challenges.Python[0], payload.game)).toBe(0);
    expect(award(balance, { ...solve, first: false, xp: 0 })).toBeUndefined();
    expect(award(balance, solve)).toBeUndefined();
    expect(balance).toEqual(wallet);
    for (const task of tasks)
      expect(complete(recovered, task, payload.game)).toBe(0);
    expect(payload.game).toEqual(game);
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

test("only the service can reserve AI requests and both caps fail closed", async () => {
  const db = new PGlite();
  const id = "00000000-0000-0000-0000-000000000001";
  const reserve = async () =>
    (
      await db.query<{ ok: boolean }>(
        `select public.reserve_mentor('${id}') as ok`,
      )
    ).rows[0].ok;
  try {
    await db.exec(
      "create role anon;create role authenticated;create role service_role;",
    );
    await db.exec(
      readFileSync("supabase/migrations/202612160002_mentor_quota.sql", "utf8"),
    );
    await db.exec(
      readFileSync("supabase/migrations/202612190001_mentor_burst.sql", "utf8"),
    );
    await db.exec("set role authenticated");
    await expect(reserve()).rejects.toThrow();
    await db.exec("set role service_role");
    for (let round = 0; round < 3; round++) {
      for (let n = 0; n < 4; n++) expect(await reserve()).toBe(true);
      expect(await reserve()).toBe(false);
      await db.exec(
        "reset role;update public.mentor_quota set recent=array[clock_timestamp()-interval '61 seconds'];set role service_role",
      );
    }
    expect(await reserve()).toBe(false);
    await db.exec(
      "reset role; update public.mentor_quota set day=current_date-1; set role service_role",
    );
    expect(await reserve()).toBe(true);
    await db.exec(
      "reset role; update public.mentor_quota set recent=array_fill(clock_timestamp(),array[20]) where id='all';set role service_role",
    );
    expect(await reserve()).toBe(false);
    await db.exec("reset role");
    expect(
      (
        await db.query(
          "select calls from public.mentor_quota where id <> 'all'",
        )
      ).rows,
    ).toEqual([{ calls: 1 }]);
    await db.exec(
      "reset role;update public.mentor_quota set recent='{}',calls=200 where id='all'; set role service_role",
    );
    expect(await reserve()).toBe(false);
  } finally {
    await db.close();
  }
}, 20000);
