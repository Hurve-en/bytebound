export function streakInfo(
  g: { days: Record<string, { count: number }> },
  today: string,
) {
  const dates = Object.keys(g.days)
    .filter((d) => g.days[d].count)
    .sort();
  let count = 0,
    longest = 0,
    prev = "",
    rest = false;
  for (const d of dates) {
    const gap = (Date.parse(d) - Date.parse(prev)) / 86400000;
    if (gap === 2 && !rest) rest = true;
    else if (gap !== 1) {
      rest = false;
      count = 0;
    }
    count++;
    longest = Math.max(longest, count);
    prev = d;
  }
  const gap = (Date.parse(today) - Date.parse(prev)) / 86400000;
  if (gap === 2 && !rest) rest = true;
  else if (gap >= 2) {
    rest = false;
    count = 0;
  }
  return { streak: count, longest, rest };
}
export function goals(
  d: { count?: number; replays?: number; recall?: number; fix?: number } = {},
) {
  return [
    {
      name: "Solve 10 exercises",
      n: (d.count || 0) - (d.replays || 0),
      goal: 10,
      xp: 50,
    },
    { name: "Solve 3 from memory", n: d.recall || 0, goal: 3, xp: 75 },
    { name: "Correct 2 mistakes", n: d.fix || 0, goal: 2, xp: 30 },
  ];
}
export function multiplier(c: number) {
  return c >= 20
    ? 2.5
    : c >= 15
      ? 2.2
      : c >= 10
        ? 2
        : c >= 5
          ? 1.5
          : c >= 3
            ? 1.2
            : 1;
}
