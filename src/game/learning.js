export function createLearning({
  state,
  errorKind,
  ids,
  errorGuide,
  base,
  topics,
  group,
}) {
  function logCheck(i, ok, independent, reason) {
    const log = state.game.learning,
      r = state.records[i];
    if (
      !state.done[i] &&
      !r?.missed &&
      !r?.guided &&
      !r?.recall &&
      log.first[i] === undefined
    )
      log.first[i] = ok;
    if (!ok) {
      log.recent.push([i, errorKind(reason)]);
      if (log.recent.length > 120) log.recent.shift();
    } else if (independent) log.recent = log.recent.filter(([id]) => id !== i);
  }
  function learningReport() {
    const { learning, pending } = state.game,
      first = Object.values(learning.first);
    const report = {
      solved: ids.filter((i) => state.done[i]).length,
      total: ids.length,
      correct: 0,
      attempts: 0,
      independent: 0,
      dueCount: 0,
      firstRight: first.filter(Boolean).length,
      firstTries: first.length,
      focus: [],
    };
    const active = new Map();
    for (const i of ids) {
      const r = state.records[i];
      if (!r) continue;
      report.correct += r.recall + r.guided;
      report.attempts += r.recall + r.guided + r.missed;
      report.independent += r.recall;
      if (r.due && r.due <= Date.now()) report.dueCount++;
      if (r.missed && pending[i])
        active.set(i, { i, counts: { prior: r.missed }, last: -1 });
    }
    learning.recent.forEach(([i, k], last) => {
      const entry = active.get(i) || { i, counts: {} };
      delete entry.counts.prior;
      entry.counts[k] = (entry.counts[k] || 0) + 1;
      entry.last = last;
      active.set(i, entry);
    });
    // Rank repeated issues first, taking at most one practice target per topic.
    const items = [...active.values()]
      .map(({ i, counts, last }) => {
        const [kind, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
        const [title, tip] = errorGuide[kind];
        const detail =
          (kind === "prior"
            ? n + " total " + (n === 1 ? "miss" : "misses")
            : n + "× " + title.toLowerCase()) +
          " · " +
          base(i).title;
        return { topic: topics[group(i)].name, title, i, detail, tip, n, last };
      })
      .sort((a, b) => b.n - a.n || b.last - a.last);
    for (const item of items) {
      if (!report.focus.some((x) => x.topic === item.topic))
        report.focus.push(item);
      if (report.focus.length === 3) break;
    }
    return report;
  }

  return { learningReport, logCheck };
}
