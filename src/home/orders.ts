import { purchase, type Wallet } from "../wallet/model";
import { catalog, type Placement, type Product } from "./catalog";
import { layoutError } from "./placement";
import type { House } from "./scene";

export function order(
  wallet: Wallet,
  level: number,
  house: House,
  id: Product,
  p?: Placement,
) {
  const owned = wallet.purchases?.includes(id);
  if (id === "nook" ? owned || p : !p && !owned) return;
  if (
    p &&
    (p.id !== id || (p.room === "nook" && !wallet.purchases?.includes("nook")))
  )
    return;
  const layout = (house.layout ?? []).filter((i) => i.id !== id);
  if (p) layout.push(p);
  if (layoutError(layout)) return;
  const next = owned ? wallet : purchase(wallet, id, level);
  if (!next) return;
  return {
    wallet: next,
    house: { ...house, layout },
    message:
      catalog[id].name +
      (id === "nook" ? " unlocked." : p ? " placed." : " stored."),
  };
}
