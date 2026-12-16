// Rank and level are both derived from existing lifetime XP. Never store a second progression counter.
export const rankRoad = (
  [
    ["Code Rookie", 1],
    ["Python Apprentice", 6],
    ["Junior Developer", 11],
    ["Problem Solver", 16],
    ["Backend Builder", 21],
    ["API Developer", 26],
    ["Software Engineer", 31],
    ["Engineering Master", 41],
  ] as const
).map(([name, level]) => ({ name, level, xp: (level - 1) * 200 }));

export function rankForXP(xp: number) {
  const goal = rankRoad.findIndex((r) => r.xp > xp);
  const rankIndex = (goal < 0 ? rankRoad.length : goal) - 1;
  const current = rankRoad[rankIndex],
    nextRank = rankRoad[rankIndex + 1] || null;
  return {
    rank: current.name,
    rankIndex,
    nextRank,
    rankRemaining: nextRank ? nextRank.xp - xp : 0,
    rankProgress: nextRank ? (xp - current.xp) / (nextRank.xp - current.xp) : 1,
  };
}
