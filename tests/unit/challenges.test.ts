import { expect, test } from "vitest";
import {
  challenges,
  complete,
  points,
  rewards,
  tiers,
} from "../../src/labs/challenges";
import { emptyLabs, labsSchema } from "../../src/labs/state";

test("all challenge banks cover five tiers with globally stable, distinct IDs", () => {
  const all = Object.values(challenges).flat();
  expect(new Set(all.map((q) => q.id)).size).toBe(480);
  for (const bank of Object.values(challenges)) {
    expect(new Set(bank.map((q) => q.difficulty))).toEqual(new Set(tiers));
  }
});
test("all tiers preserve guided status and cannot reward replay after restore", () => {
  const game = { xp: 15 };
  for (const q of challenges.Python) {
    const labs = emptyLabs();
    expect(points(labs, q)).toBe(rewards[q.difficulty]);
    labs.guided = { [q.id]: true };
    const restored = labsSchema.parse(labs);
    expect(complete(restored, q, game)).toBe(rewards[q.difficulty] / 2);
    expect(complete(labsSchema.parse(restored), q, game)).toBe(0);
  }
  expect(game.xp).toBe(3115);
});

test("both core courses have ten executable challenges per difficulty", async () => {
  const { execFileSync } = await import("node:child_process");
  const all = [challenges.Python, challenges["API Engineering"]];
  for (const bank of all) {
    for (const tier of tiers)
      expect(bank.filter((q) => q.difficulty === tier)).toHaveLength(10);
  }
  execFileSync(
    "python3",
    [
      "-I",
      "-c",
      `
import copy,json,sys
for q in json.load(sys.stdin):
    scope={}
    exec(q["answer"],scope)
    cases=q["cases"]
    assert len(cases)>=3 and len({json.dumps(v) for _,v in cases})>=2,q["id"]
    for x,y in cases:
        actual=scope[q["id"].split("_",1)[1]](copy.deepcopy(x))
        assert json.dumps(actual,sort_keys=True)==json.dumps(y,sort_keys=True),(q["id"],x,y,actual)
`,
    ],
    { input: JSON.stringify(all.flat()) },
  );
});
