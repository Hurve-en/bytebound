import { streakInfo, goals, multiplier } from "./rules";
export function createProgression({
  dateKey,
  state,
  rankForXP,
  ids,
  persist,
  playSound,
  topics,
  group,
  outfitGoals,
  outfitNames,
}) {
  function stats() {
    const g = state.game,
      today = new Date(),
      xp = g.xp,
      level = Math.min(50, 1 + Math.floor(xp / 200));
    const road = rankForXP(xp);
    const daily = (n) =>
      Array.from({ length: n }, (_, i) => {
        const date = dateKey(today, i + 1 - n);
        return { date, count: g.days[date]?.count || 0 };
      });
    const week = daily(7),
      month = daily(30),
      history = streakInfo(g, dateKey());
    const stars = ids.map((i) =>
      !state.done[i]
        ? 0
        : g.recalls[i]?.master
          ? 3
          : g.recalls[i] || state.records[i]?.recall
            ? 2
            : 1,
    );
    const perfect = Object.keys(g.perfect).length;
    const months = {};
    for (const date of Object.keys(g.days)) {
      const monthKey = date.slice(0, 7);
      months[monthKey] = (months[monthKey] || 0) + 1;
    }
    const badges = [
      ["First steps", "Pass a coding exercise", stars.some(Boolean)],
      ["On fire", "Get five in a row", g.best >= 5],
      ["Unstoppable", "Get ten in a row", g.best >= 10],
      ["Legendary", "Get twenty in a row", g.best >= 20],
      ["Bug hunter", "Fix five debugging exercises", g.debug >= 5],
      ["Bounce back", "Correct a mistake", g.fixes > 0],
      ["Crystal ball", "Predict five outputs", g.predict >= 5],
      ["Perfect ten", "Complete a topic with no errors", perfect > 0],
      [
        "From memory",
        "Solve three different exercises unaided",
        stars.filter((x) => x >= 2).length >= 3,
      ],
      [
        "Long-term recall",
        "Earn three stars on one exercise",
        stars.includes(3),
      ],
      ["Revisited", "Pass a scheduled review", g.reviews > 0],
      ["Seven days", "Reach a seven-day streak", history.longest >= 7],
      [
        "Consistent",
        "Practice on 20 days in a calendar month",
        Object.values(months).some((n) => n >= 20),
      ],
      ["Python boss", "Build the grade processor", !!g.bosses[0]],
      ["API boss", "Build the task client", !!g.bosses[1]],
      [
        "Python complete",
        "Pass all 160 Python exercises",
        stars.slice(0, 160).every(Boolean),
      ],
      [
        "API complete",
        "Pass all 120 API exercises",
        stars.slice(160).every(Boolean),
      ],
    ].map(([name, detail, earned]) => ({ name, detail, earned }));
    return {
      xp,
      level,
      ...road,
      levelXP: level === 50 ? 200 : xp % 200,
      needed: 200,
      combo: g.combo,
      best: g.best,
      multiplier: multiplier(g.combo),
      nextCombo:
        [3, 5, 10, 15, 20].find((x) => x > g.combo) ||
        Math.floor(g.combo / 5) * 5 + 5,
      ...history,
      week,
      month,
      quests: goals(g.days[dateKey()]),
      stars,
      badges,
      perfect,
      bestDay: Math.max(0, ...Object.values(g.days).map((d) => d.count)),
      bestSprint: g.bestSprint,
    };
  }
  function recordSprint(n) {
    state.game.bestSprint = Math.max(n, state.game.bestSprint);
    persist();
  }
  function pendingKey(i, m) {
    return m === "boss"
      ? "boss" + groupTrack(i)
      : m === "predict"
        ? "predict" + i
        : i;
  }
  function groupTrack(i) {
    return i < 160 ? 0 : 1;
  }
  function miss(i, m) {
    const g = state.game;
    g.combo = 0;
    g.pending[pendingKey(i, m)] = true;
    playSound("error");
  }
  function eligible(i, mode) {
    if (mode === "boss") return !state.game.bosses[groupTrack(i)];
    return !state.done[i] && (mode !== "predict" || !state.game.predicted[i]);
  }
  function award({ i, unaided, alt, mode, debug, hidden = unaided }) {
    const g = state.game,
      t = dateKey(),
      before = stats(),
      first = eligible(i, mode),
      key = pendingKey(i, mode),
      recovered = !!g.pending[key],
      isBoss = mode === "boss",
      predict = mode === "predict",
      code = !predict && !isBoss;
    delete g.pending[key];
    const d = (g.days[t] ??= { count: 0, recall: 0, fix: 0, paid: [] });
    d.count++;
    if (predict) g.predict++;
    if (debug && code) g.debug++;
    if (mode === "review") g.reviews++;
    if (recovered) g.fixes++;
    if (unaided && code) {
      const r = g.recalls[i];
      if (!r) g.recalls[i] = { date: t, alt: !!alt, master: false };
      else if (r.date < t && r.alt !== !!alt) r.master = true;
    }
    if (!first) {
      d.replays = (d.replays ?? 0) + 1;
      playSound("correct");
      return {
        xp: 0,
        bonus: 0,
        kind: "correct",
        message: "Practice complete",
        combo: 0,
        badges: [],
        newDay: d.count === 1,
        streak: streakInfo(g, t).streak,
      };
    }
    if (isBoss) g.bosses[groupTrack(i)] = true;
    else if (predict) g.predicted[i] = true;
    else state.done[i] = true;
    g.combo++;
    g.best = Math.max(g.combo, g.best);
    if (recovered) d.fix++;
    if (unaided && code) d.recall++;
    const basePoints = predict
      ? 5
      : mode === "review"
        ? 15
        : debug || unaided
          ? 20
          : 10;
    const bonus = hidden && !predict ? 10 : 0;
    let xp =
      bonus +
      (isBoss ? 250 : Math.round(basePoints * multiplier(g.combo))) +
      (recovered ? 10 : 0);
    const topic =
      code &&
      topics[group(i)].items.every((_, j) => state.done[group(i) * 10 + j]);
    let perfect = false;
    if (topic) {
      xp += 50;
      perfect = topics[group(i)].items.every(
        (_, j) => !state.records[group(i) * 10 + j]?.missed,
      );
      if (perfect) {
        g.perfect[group(i)] = true;
        xp += 100;
      }
    }
    const quests = [];
    const questAwards = [];
    goals(d).forEach((q, j) => {
      if (q.n >= q.goal && !d.paid.includes(j)) {
        xp += q.xp;
        d.paid.push(j);
        quests.push(q.name);
        questAwards.push(q.name + " +" + q.xp);
      }
    });
    g.xp += xp;
    const after = stats(),
      levelUp = after.level > before.level,
      badges = after.badges
        .filter((b, j) => b.earned && !before.badges[j].earned)
        .map((b) => b.name);
    const milestone = {
      3: "Nice streak",
      5: "On fire",
      10: "Unstoppable",
      15: "Code master",
      20: "Legendary",
    }[g.combo];
    const kind =
      isBoss || topic
        ? "topic"
        : levelUp
          ? "level"
          : milestone
            ? g.combo >= 10
              ? "ten"
              : g.combo === 5
                ? "five"
                : "three"
            : recovered
              ? "recovery"
              : quests.length
                ? "goal"
                : bonus
                  ? "hidden"
                  : badges.length
                    ? "badge"
                    : "correct";
    const praise = isBoss
      ? "Boss cleared"
      : predict
        ? "Output predicted"
        : unaided
          ? "Solved from memory"
          : debug
            ? "Bug fixed"
            : "Correct";
    const message =
      [
        perfect ? "Perfect topic" : topic ? "Topic complete" : "",
        levelUp ? "Level " + after.level : "",
        milestone,
        recovered ? "Mistake fixed" : "",
        quests.length ? "Quest complete" : "",
        badges[0],
      ]
        .filter(Boolean)
        .filter((x, i, a) => a.indexOf(x) === i)
        .join(" · ") || praise;
    const rankUp = after.rankIndex > before.rankIndex;
    playSound(rankUp ? "promotion" : kind, false, bonus > 0);
    const tier = outfitGoals.indexOf(g.combo);
    const unlock = tier >= 3 && before.best < g.combo ? outfitNames[tier] : "";
    return {
      xp,
      breakdown: [
        isBoss
          ? "Boss +250"
          : "Base " + basePoints + " × " + multiplier(g.combo),
        bonus && "Hidden answer +10",
        recovered && "Recovery +10",
        topic && "Topic +50",
        perfect && "Perfect +100",
        ...questAwards,
      ]
        .filter(Boolean)
        .join(" · "),
      rankUp,
      unlock,
      bonus,
      kind,
      message,
      combo: g.combo,
      levelUp,
      badges,
      newDay: d.count === 1,
      streak: after.streak,
    };
  }

  return { stats, recordSprint, miss, eligible, award };
}
