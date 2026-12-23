import { z } from "zod";
import { catalog, products, type Product } from "../home/catalog";
import { rewards } from "../labs/challenges";
import type { Difficulty } from "../labs/content";

export const parcels = [10, 15, 15, 20, 20, 25, 35].map((coins, i) => ({
  index: i + 1,
  coins,
  xp: [5, 5, 10, 10, 10, 15, 15][i],
}));
const count = z.int().nonnegative();
const parcel = z
  .strictObject({
    index: z.int().min(1).max(7),
    coins: count,
    xp: count,
  })
  .refine(
    ({ index, coins, xp }) =>
      parcels[index - 1]?.coins === coins && parcels[index - 1].xp === xp,
  );
const limit = 20;
const receipt = z
  .strictObject({
    day: z.iso.date(),
    title: z.string().max(200),
    breakdown: z.string().max(500).optional(),
    coins: count,
    xp: count,
    parcel: parcel.optional(),
    guided: z.boolean(),
  })
  .refine(
    (r) => r.coins >= (r.parcel?.coins ?? 0) && r.xp >= (r.parcel?.xp ?? 0),
  );
export type Receipt = z.infer<typeof receipt>;

const purchases = z
  .array(z.enum(products))
  .max(products.length)
  .refine((ids) => new Set(ids).size === ids.length);
export const spent = (ids: readonly Product[]) =>
  ids.reduce((total, id) => total + catalog[id].price, 0);

export const walletSchema = z
  .strictObject({
    coins: count,
    purchases: purchases.optional(),
    days: count.max(3652425),
    lastDay: z.union([z.literal(""), z.iso.date()]),
    history: z.array(receipt).max(limit),
    credits: z.record(
      z.string().regex(/^(first|review):.{1,256}$/),
      count.max(160),
    ),
  })
  .refine(({ coins, days, lastDay, credits, history, purchases = [] }) => {
    if (!!days !== !!lastDay || !!days !== !!history.length) return false;
    const daily = parcels.reduce(
      (sum, p) =>
        sum + p.coins * (Math.floor(days / 7) + Number(p.index <= days % 7)),
      0,
    );
    if (
      coins + spent(purchases) !==
      Object.values(credits).reduce((sum, v) => sum + v, daily)
    )
      return false;
    let remaining = days;
    let latest = lastDay;
    for (const r of history) {
      if (!r.parcel) continue;
      if (remaining === days ? r.day !== latest : r.day >= latest) return false;
      if (remaining <= 0 || r.parcel.index !== ((remaining - 1) % 7) + 1)
        return false;
      latest = r.day;
      remaining--;
    }
    return history.length === limit || remaining === 0;
  });
export type Wallet = z.infer<typeof walletSchema>;
export function purchase(
  wallet: Wallet,
  id: Product,
  level: number,
): Wallet | null {
  const owned = wallet.purchases ?? [];
  if (!Object.hasOwn(catalog, id) || owned.includes(id)) return null;
  const item = catalog[id];
  if (
    !Number.isSafeInteger(level) ||
    level < item.level ||
    wallet.coins < item.price
  )
    return null;
  return {
    ...wallet,
    credits: { ...wallet.credits },
    history: [...wallet.history],
    coins: wallet.coins - item.price,
    purchases: [...owned, id],
  };
}

export const emptyWallet = (): Wallet => ({
  coins: 0,
  days: 0,
  lastDay: "",
  history: [],
  credits: {},
});
export const nextParcel = (wallet: Wallet) =>
  parcels[wallet.days % parcels.length];
export const coinReward = (difficulty?: Difficulty, guided = false) =>
  difficulty ? rewards[difficulty] / (guided ? 4 : 2) : 0;

export type Solve = {
  day: string;
  id: string;
  title: string;
  breakdown?: string;
  first: boolean;
  guided: boolean;
  difficulty?: Difficulty;
  xp: number;
  review?: string;
};

export function award(wallet: Wallet, solve: Solve): Receipt | undefined {
  const { day, id, guided, difficulty, first, review } = solve;
  const key = first
    ? "first:" + id
    : review && !guided
      ? "review:" + id + ":" + review
      : "";
  const fresh = !!key && !Object.hasOwn(wallet.credits, key);
  const base = fresh ? coinReward(difficulty, guided) / (first ? 1 : 5) : 0;
  const xp = fresh && first ? solve.xp : 0;
  const delivery = day > wallet.lastDay ? nextParcel(wallet) : undefined;
  if (!delivery && !base && !xp) return;
  if (fresh) wallet.credits[key] = base;
  if (delivery) {
    wallet.days++;
    wallet.lastDay = day;
  }
  const result: Receipt = {
    day,
    title: solve.title.slice(0, 200),
    guided,
    ...(fresh &&
      solve.breakdown && { breakdown: solve.breakdown.slice(0, 500) }),
    coins: base + (delivery?.coins ?? 0),
    xp: xp + (delivery?.xp ?? 0),
    ...(delivery && { parcel: { ...delivery } }),
  };
  wallet.coins += result.coins;
  wallet.history.unshift(result);
  wallet.history.length = Math.min(wallet.history.length, limit);
  return result;
}
