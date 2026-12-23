import { homeSchema, starterHouse } from "../home/scene";
import { emptyWallet, walletSchema } from "../wallet/model";
import { emptyLabs, labsSchema } from "../labs/state";
import { planSchema } from "../mentor/profile";
export function createCodec({ ids, range, base }) {
  const initial = () => ({
    version: 2,
    plan: undefined,
    labs: emptyLabs(),
    wallet: emptyWallet(),
    home: starterHouse(),
    track: 0,
    pos: [0, 160],
    hidden: [true, true],
    last: [null, null],
    enter: true,
    game: newGame(),
    sound: true,
    drafts: {},
    done: {},
    answers: {},
    alt: {},
    used: {},
    records: {},
    today: "",
    passes: 0,
  });
  const bool = (v) => typeof v === "boolean",
    validNum = (v) =>
      Number.isSafeInteger(v) && v >= 0 && v <= 8640000000000000;
  function validate(obj, { local = false } = {}) {
    const assert = (x) => {
      if (!x) throw Error("Invalid progress backup");
    };
    const map = (o) => o && typeof o === "object" && !Array.isArray(o),
      code = (x) => typeof x === "string" && x.length <= 20000;
    assert(map(obj));
    const old = obj.version === undefined;
    const out = initial();
    if (!old && obj.home !== undefined) {
      const home = homeSchema.safeParse(obj.home);
      if (!local) assert(home.success);
      if (home.success) out.home = home.data;
    }
    if (!old && obj.wallet !== undefined) {
      const wallet = walletSchema.safeParse(obj.wallet);
      if (!local) assert(wallet.success);
      if (wallet.success) out.wallet = wallet.data;
    }
    if (out.home.layout?.length) {
      const owned = new Set(out.wallet.purchases);
      const valid = out.home.layout.filter(
        ({ id, room }) => owned.has(id) && (room !== "nook" || owned.has("nook")),
      );
      if (!local) assert(valid.length === out.home.layout.length);
      out.home.layout = valid;
    }
    if (!old && obj.labs !== undefined) {
      const labs = labsSchema.safeParse(obj.labs);
      if (!local) assert(labs.success);
      if (labs.success) out.labs = labs.data;
    }
    if (!old && obj.plan !== undefined) {
      const plan = planSchema.safeParse(obj.plan);
      if (!local) assert(plan.success);
      out.plan = plan.data;
    }
    function copy(k, test) {
      assert(map(obj[k]));
      for (const [i, v] of Object.entries(obj[k])) {
        assert(
          ids.includes(+i) &&
            String(+i) === i &&
            (!old || +i < 160) &&
            test(v, +i),
        );
        out[k][i] = v;
      }
    }
    copy("drafts", code);
    copy("done", (v) => v === true);
    assert(bool(obj.enter));
    out.enter = obj.enter;
    if (old) {
      assert(range(0).includes(obj.index) && bool(obj.hidden));
      out.pos[0] = obj.index;
      out.hidden[0] = obj.hidden;
      out.game = readGame(null, out);
      return out;
    }
    assert(
      obj.version === 2 &&
        [0, 1].includes(obj.track) &&
        bool(obj.sound) &&
        validNum(obj.passes) &&
        typeof obj.today === "string" &&
        obj.today.length <= 32,
    );
    for (const k of ["pos", "hidden", "last"])
      assert(Array.isArray(obj[k]) && obj[k].length === 2);
    for (let t = 0; t < 2; t++)
      assert(
        range(t).includes(obj.pos[t]) &&
          bool(obj.hidden[t]) &&
          (obj.last[t] === null ||
            (range(t).includes(obj.last[t]) && out.done[obj.last[t]])),
      );
    for (const k of [
      "pos",
      "hidden",
      "last",
      "sound",
      "track",
      "today",
      "passes",
    ])
      out[k] = obj[k];
    copy(
      "answers",
      (v, i) =>
        map(v) &&
        out.done[i] &&
        code(v.code) &&
        bool(v.alt) &&
        (!v.alt || base(i).variation),
    );
    copy("used", bool);
    copy("alt", (v, i) => bool(v) && (!v || base(i).variation));
    copy(
      "records",
      (v) =>
        map(v) &&
        ["due", "stage", "guided", "recall", "missed"].every((k) =>
          validNum(v[k]),
        ) &&
        v.stage <= 2,
    );
    // A stricter import boundary must not strand an existing local player.
    if (!local && obj.game != null) {
      const game = obj.game;
      for (const field of ["days", "recalls", "pending", "perfect", "bosses"])
        assert(map(game[field]));
      const validDay = (day) =>
        typeof day === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(day) &&
        Number.isFinite(Date.parse(day)) &&
        new Date(day).toISOString().slice(0, 10) === day;
      for (const [day, entry] of Object.entries(game.days)) {
        assert(validDay(day) && map(entry) && Array.isArray(entry.paid));
        assert(new Set(entry.paid).size === entry.paid.length);
      }
      for (const recall of Object.values(game.recalls))
        assert(map(recall) && validDay(recall.date));
      const validIndex = (key, limit) =>
        /^(0|[1-9]\d*)$/.test(key) && Number(key) < limit;
      for (const key of Object.keys(game.perfect))
        assert(validIndex(key, ids.length / 10));
      for (const key of Object.keys(game.bosses))
        assert(validIndex(key, out.pos.length));
      for (const key of Object.keys(game.pending))
        assert(
          key.startsWith("boss")
            ? validIndex(key.slice(4), out.pos.length)
            : validIndex(key.replace(/^predict/, ""), ids.length),
        );
    }
    out.game = readGame(obj.game, out);
    return out;
  }
  // Profile data travels with the existing offline backup. No submitted text or tracebacks are copied.
  const outfitGoals = [0, 0, 0, 5, 10, 25, 50, 100];
  const outfitNames = [
    "Starter",
    "Street",
    "Sport",
    "Ember",
    "Frost",
    "Nova",
    "Solar",
    "Eclipse",
  ];
  function avatarData(value, best = 0) {
    const v = value || {},
      color = (k) =>
        Number.isInteger(v[k]) && v[k] >= 0 && v[k] < 4 ? v[k] : 0;
    const name =
      typeof v.name === "string"
        ? Array.from(v.name.trim()).slice(0, 20).join("")
        : "";
    const result = {
      name: name || "Player",
      gender: v.gender === "female" ? "female" : "male",
      skin: color("skin"),
      hair: color("hair"),
    };
    for (const slot of ["hat", "top", "pants", "shoes", "acc1", "acc2"]) {
      const id = v[slot];
      result[slot] = Number.isInteger(id) && outfitGoals[id] <= best ? id : 0;
    }
    return result;
  }
  const errorGuide = {
    indent: [
      "Indentation",
      "Use four spaces for each block. Align statements that belong together.",
    ],
    syntax: [
      "Syntax",
      "Check the reported line and the one above for a missing colon, quote or bracket.",
    ],
    name: [
      "Undefined name",
      "Compare spelling and capitalization. Assign each variable before reading it.",
    ],
    type: [
      "Type mismatch",
      "Check the type of each input. Convert text to a number before doing arithmetic.",
    ],
    value: [
      "Invalid value",
      "Inspect the input before converting it. Check the format and allowed values.",
    ],
    key: [
      "Missing key",
      "Check the dictionary keys and their spelling before looking up the value.",
    ],
    index: [
      "Index out of range",
      "Count from zero. The last valid position is the length minus one.",
    ],
    attribute: [
      "Missing attribute",
      "Check which methods belong to this object and how each method is spelled.",
    ],
    division: [
      "Division by zero",
      "Check that the divisor is nonzero before dividing.",
    ],
    output: [
      "Output mismatch",
      "Compare the first different line. Check spaces, capitalization and the order of values.",
    ],
    empty: [
      "Missing output",
      "Use print() and check that execution reaches it. Returning a value alone does not display it.",
    ],
    method: [
      "Required technique",
      "Recheck which Python construct the task asks you to use, even when the output matches.",
    ],
    returns: [
      "Function result",
      "Trace a second input. Return the computed value with the expected type.",
    ],
    behavior: [
      "Additional test",
      "Check the required type and behavior with another input. Local variable names are your choice.",
    ],
    runtime: [
      "Execution error",
      "Read the exception on the reported line and trace its input values.",
    ],
    prior: [
      "Earlier mistake",
      "Try this exercise without opening the answer. Compare your result with the expected output.",
    ],
  };
  function errorKind(text) {
    const exception = /^(?:Line \d+: )?(\w+Error)\b/.exec(text)?.[1];
    if (exception)
      return (
        {
          SyntaxError: "syntax",
          IndentationError: "indent",
          TabError: "indent",
          NameError: "name",
          UnboundLocalError: "name",
          ValueError: "value",
          TypeError: "type",
          KeyError: "key",
          IndexError: "index",
          AttributeError: "attribute",
          ZeroDivisionError: "division",
        }[exception] || "runtime"
      );
    if (text.startsWith("Output differs")) return "output";
    if (text.startsWith("No output")) return "empty";
    if (text.startsWith("Your output matches")) return "method";
    if (text.startsWith("The output matches")) return "behavior";
    if (/ should return | raised /.test(text)) return "returns";
    return "runtime";
  }
  function readLearning(data) {
    const log = { first: {}, recent: [] };
    for (const i of ids)
      if (typeof data?.first?.[i] === "boolean") log.first[i] = data.first[i];
    if (Array.isArray(data?.recent))
      for (const event of data.recent.slice(-120)) {
        if (
          Array.isArray(event) &&
          ids.includes(event[0]) &&
          typeof event[1] === "string" &&
          Object.hasOwn(errorGuide, event[1])
        )
          log.recent.push([event[0], event[1]]);
      }
    return log;
  }

  // Offline activity ledger. Local calendar keys avoid midnight errors at UTC boundaries.
  function dateKey(d = new Date(), offset = 0) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, 12);
    return [
      x.getFullYear(),
      String(x.getMonth() + 1).padStart(2, "0"),
      String(x.getDate()).padStart(2, "0"),
    ].join("-");
  }
  function newGame() {
    return {
      version: 1,
      avatar: avatarData(),
      learning: readLearning(),
      fxStyle: "burst",
      fxPower: 2,
      fxShake: false,
      dark: false,
      mascot: "Byte",
      music: "off",
      musicVolume: 0.32,
      xp: 0,
      combo: 0,
      best: 0,
      bestSprint: 0,
      volume: 0.48,
      byte: true,
      taps: true,
      tapLevel: 0.56,
      scenery: true,
      days: {},
      recalls: {},
      pending: {},
      perfect: {},
      bosses: {},
      debug: 0,
      predict: 0,
      predicted: {},
      reviews: 0,
      fixes: 0,
    };
  }
  function readGame(g, out) {
    const a = newGame();
    if (g == null) {
      a.xp = 10 * Object.keys(out.done).length;
      if (out.today === new Date().toDateString() && out.passes)
        a.days[dateKey()] = { count: out.passes, recall: 0, fix: 0, paid: [] };
      return a;
    }
    function ok(v) {
      if (!v) throw Error("Invalid game backup");
    }
    function num(v) {
      ok(Number.isSafeInteger(v) && v >= 0 && v < 1e10);
      return v;
    }
    function date(v) {
      ok(
        typeof v === "string" &&
          /^\d{4}-\d\d-\d\d$/.test(v) &&
          isFinite(Date.parse(v)),
      );
      return v;
    }
    ok(
      g.version === 1 &&
        typeof g.byte === "boolean" &&
        typeof g.volume === "number" &&
        g.volume >= 0 &&
        g.volume <= 1,
    );
    if (typeof g.taps === "boolean") a.taps = g.taps;
    if (typeof g.scenery === "boolean") a.scenery = g.scenery;
    if (Number.isFinite(g.tapLevel) && g.tapLevel >= 0 && g.tapLevel <= 1)
      a.tapLevel = g.tapLevel;
    if (typeof g.dark === "boolean") a.dark = g.dark;
    if (typeof g.mascot === "string")
      a.mascot = Array.from(g.mascot.trim()).slice(0, 20).join("") || "Byte";
    if (["off", "chill", "boost"].includes(g.music)) a.music = g.music;
    if (
      Number.isFinite(g.musicVolume) &&
      g.musicVolume >= 0 &&
      g.musicVolume <= 1
    )
      a.musicVolume = g.musicVolume;
    a.volume = g.volume;
    a.byte = g.byte;
    for (const k of [
      "xp",
      "combo",
      "best",
      "bestSprint",
      "debug",
      "predict",
      "reviews",
      "fixes",
    ])
      a[k] = num(g[k]);
    if (["off", "burst", "ember", "zap", "stars", "coins"].includes(g.fxStyle))
      a.fxStyle = g.fxStyle;
    if ([1, 2, 3].includes(g.fxPower)) a.fxPower = g.fxPower;
    if (typeof g.fxShake === "boolean") a.fxShake = g.fxShake;
    a.avatar = avatarData(g.avatar, a.best);
    a.learning = readLearning(g.learning);
    if (g.predicted !== undefined) {
      ok(
        g.predicted &&
          typeof g.predicted === "object" &&
          !Array.isArray(g.predicted),
      );
      for (const [key, value] of Object.entries(g.predicted)) {
        ok(String(+key) === key && ids.includes(+key) && value === true);
        a.predicted[key] = true;
      }
    }
    for (const [k, d] of Object.entries(g.days)) {
      if (d.replays !== undefined) ok(num(d.replays) <= d.count);
      ok(
        Array.isArray(d.paid) &&
          d.paid.length <= 3 &&
          d.paid.every((v) => [0, 1, 2].includes(v)),
      );
      a.days[date(k)] = {
        count: num(d.count),
        ...(d.replays ? { replays: d.replays } : {}),
        recall: num(d.recall),
        fix: num(d.fix),
        paid: [...d.paid],
      };
    }
    for (const [k, r] of Object.entries(g.recalls)) {
      ok(
        ids.includes(+k) &&
          String(+k) === k &&
          typeof r.alt === "boolean" &&
          typeof r.master === "boolean",
      );
      a.recalls[k] = { date: date(r.date), alt: r.alt, master: r.master };
    }
    for (const name of ["pending", "perfect", "bosses"])
      for (const [k, v] of Object.entries(g[name])) {
        ok(/^(?:boss|predict)?\d{1,3}$/.test(k) && v === true);
        a[name][k] = true;
      }
    return a;
  }

  return {
    dateKey,
    outfitGoals,
    outfitNames,
    errorKind,
    errorGuide,
    validate,
    initial,
  };
}
