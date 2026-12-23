import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { catalog, products, type Placement, type Product } from "./catalog";
import { drawPreview, placementError } from "./layout";
import { drawPiece } from "./shopArt";
import type { House } from "./scene";
import type { HomeGame } from "./session";
import "./shop.css";

type Room = Placement["room"];
function floor(room: Room) {
  return room === "inside"
    ? { x: 32, y: 48, w: 8, h: 6 }
    : { x: 64, y: 64, w: 4, h: 4 };
}

function suggest(house: House, id: Product, room: Room): Placement {
  const existing = house.layout?.find((p) => p.id === id);
  if (existing?.room === room) return existing;
  const base = {
    id,
    room,
    x: 0,
    y: 0,
    rotated: false,
    active: existing?.active ?? id !== "fern",
  };
  if (id === "nook") return base;
  const { w, h } = floor(room);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const candidate = { ...base, x, y };
      if (!placementError(house, candidate)) return candidate;
    }
  return base;
}

function Sprite({ id }: { id: Product }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.clearRect(0, 0, 56, 36);
    drawPiece(
      ctx,
      id,
      28 - catalog[id].w * 8,
      34 - catalog[id].h * 16,
      false,
      2,
      true,
    );
  }, [id]);
  return <canvas aria-hidden="true" width={56} height={36} ref={ref} />;
}
function Coins({ value }: { value: number }) {
  return (
    <span className="shopCoins" aria-label={value + " coins"}>
      <i aria-hidden="true" />
      {value.toLocaleString()}
    </span>
  );
}

export function Shop({ game }: { game: HomeGame }) {
  const s = useSyncExternalStore(game.subscribe, game.snapshot);
  const preview = useRef<HTMLCanvasElement>(null);
  const [tab, setTab] = useState("Shop");
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState("");
  const [outside, setOutside] = useState(false);
  const [p, setP] = useState(() =>
    suggest(s.house, "firefly", s.place === "nook" ? "nook" : "inside"),
  );
  const { id, room, x, y, rotated } = p,
    item = catalog[id];
  const owned = s.owned.includes(id),
    expansion = id === "nook",
    placed = s.house.layout?.find((v) => v.id === id);
  const same =
    placed &&
    placed.x === x &&
    placed.y === y &&
    placed.room === room &&
    placed.rotated === rotated;
  const stock = products.filter(
    (k) => k !== "nook" && (tab !== "Inventory" || s.owned.includes(k)),
  );
  const grid = floor(room);
  const reason = expansion ? "" : placementError(s.house, p);
  const lock = owned
    ? ""
    : s.level < item.level
      ? "Reach level " + item.level + " to unlock."
      : s.coins < item.price
        ? "Earn " + (item.price - s.coins) + " more coins."
        : "";
  const frozen = confirm || s.busy;
  const label = expansion
    ? "Expand home"
    : owned
      ? placed
        ? "Move here"
        : "Place"
      : "Buy & place";
  const noItems = tab === "Inventory" && !stock.length;
  function change(next: Placement) {
    setP(next);
    setNote("");
    setOutside(false);
  }
  function select(k: Product) {
    change(
      suggest(
        s.house,
        k,
        s.house.layout?.find((a) => a.id === k)?.room ?? room,
      ),
    );
  }
  function switchTab(t: string) {
    setTab(t);
    const first = products.find((k) => k !== "nook" && s.owned.includes(k));
    select(
      t === "Expand"
        ? "nook"
        : t === "Inventory"
          ? owned && !expansion
            ? id
            : (first ?? "firefly")
          : expansion
            ? "firefly"
            : id,
    );
  }
  function move(col: number, row: number) {
    if (
      frozen ||
      expansion ||
      col < 0 ||
      row < 0 ||
      col >= grid.w ||
      row >= grid.h
    )
      return;
    change({ ...p, x: col, y: row });
  }
  async function apply(op: "undo" | "store" | "place") {
    setNote("");
    const ok =
      op === "undo"
        ? await game.undo()
        : await game.commit(id, op === "place" && !expansion ? p : undefined);
    setConfirm(false);
    const next = game.snapshot();
    if (ok && op === "undo")
      setP(
        suggest(
          next.house,
          id,
          next.house.layout?.find((v) => v.id === id)?.room ?? room,
        ),
      );
    setNote(next.message);
  }
  useLayoutEffect(() => {
    if (noItems) return;
    const ctx = preview.current!.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    drawPreview(ctx, s.house, p, outside, s.expanded);
    if (expansion) return;
    ctx.fillStyle = "#f5ffff30";
    for (let i = 0; i <= grid.w; i++)
      ctx.fillRect(grid.x + i * 16, grid.y, 1, grid.h * 16);
    for (let i = 0; i <= grid.h; i++)
      ctx.fillRect(grid.x, grid.y + i * 16, grid.w * 16, 1);
  }, [
    s.house,
    s.expanded,
    p,
    outside,
    expansion,
    noItems,
    grid.x,
    grid.y,
    grid.w,
    grid.h,
  ]);
  return (
    <div
      className="shopShell"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          if (!s.busy) confirm ? setConfirm(false) : game.closeShop();
        }
      }}
    >
      <div className="shopTop">
        <button autoFocus disabled={s.busy} onClick={() => game.closeShop()}>
          ← Back home
        </button>
        <h2 id="homeTitle">Furnishings</h2>
        <span>Lv {s.level}</span>
        <Coins value={s.coins} />
      </div>
      <div className="shopBody">
        <div className="shopRail">
          <div className="shopTabs">
            {["Shop", "Inventory", "Expand"].map((t) => (
              <button
                key={t}
                disabled={frozen}
                aria-pressed={tab === t}
                onClick={() => switchTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {noItems ? (
            <div className="shopEmpty">
              <Sprite id="bench" />
              <strong>Your inventory is empty.</strong>Buy a piece to start
              decorating.
              <button onClick={() => switchTab("Shop")}>Browse shop</button>
            </div>
          ) : (
            <div className="shopCards">
              {(expansion ? [id] : stock).map((k) => {
                const product = catalog[k],
                  location = s.house.layout?.find((v) => v.id === k);
                return (
                  <button
                    key={k}
                    aria-label={product.name}
                    aria-description={
                      s.owned.includes(k) ? "Owned" : product.price + " coins"
                    }
                    aria-pressed={k === id}
                    disabled={frozen}
                    onClick={() => select(k)}
                  >
                    <Sprite id={k} />
                    <strong>{product.name}</strong>
                    {s.owned.includes(k) ? (
                      <span>
                        {k === "nook"
                          ? "Built"
                          : location
                            ? location.room === "nook"
                              ? "Nook"
                              : "Cottage"
                            : "Stored"}
                      </span>
                    ) : (
                      <Coins value={product.price} />
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {!noItems && (
            <div className="shopDetails">
              <span>
                {item.collection} ·{" "}
                {expansion
                  ? "Level " + item.level
                  : (rotated ? item.h : item.w) +
                    " × " +
                    (rotated ? item.w : item.h)}
              </span>
              <h3>{item.name}</h3>
              <div>{item.description}</div>
            </div>
          )}
        </div>
        {!noItems && (
          <div className="shopStage">
            <div className="shopViews">
              {!expansion && !same && (
                <span className="shopPreviewTag">Preview</span>
              )}
              {expansion ? (
                ["Interior", "Exterior"].map((t, i) => (
                  <button
                    disabled={frozen}
                    key={t}
                    aria-pressed={outside === !!i}
                    onClick={() => setOutside(!!i)}
                  >
                    {t}
                  </button>
                ))
              ) : (
                <>
                  {s.owned.includes("nook") ? (
                    (["inside", "nook"] as const).map((r) => (
                      <button
                        key={r}
                        disabled={frozen}
                        aria-pressed={r === room}
                        onClick={() => change(suggest(s.house, id, r))}
                      >
                        {r === "inside" ? "Cottage" : "Nook"}
                      </button>
                    ))
                  ) : (
                    <strong>Cottage</strong>
                  )}
                  {item.rotate && (
                    <button
                      disabled={frozen}
                      onClick={() => change({ ...p, rotated: !rotated })}
                    >
                      ↻ Rotate
                    </button>
                  )}
                </>
              )}
            </div>
            <canvas
              id="shopPreview"
              ref={preview}
              width={192}
              height={160}
              tabIndex={expansion || frozen ? -1 : 0}
              aria-label={
                expansion
                  ? "Reading nook preview"
                  : "Placement preview. Use arrow keys to move."
              }
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                move(
                  Math.floor(
                    (((e.clientX - r.left) * 192) / r.width - grid.x) / 16,
                  ),
                  Math.floor(
                    (((e.clientY - r.top) * 160) / r.height - grid.y) / 16,
                  ),
                );
              }}
              onKeyDown={(e) => {
                const dx =
                  Number(e.key === "ArrowRight") -
                  Number(e.key === "ArrowLeft");
                const dy =
                  Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
                if (dx || dy) {
                  e.preventDefault();
                  e.stopPropagation();
                  move(x + dx, y + dy);
                }
              }}
            />
            <div className="shopHint" role="status">
              {s.busy
                ? "Saving…"
                : confirm
                  ? "Spend " + item.price + " coins on " + item.name + "?"
                  : note ||
                    reason ||
                    (expansion
                      ? owned
                        ? "Your nook is ready."
                        : "Preview your new room and bay window."
                      : "Tap a tile or use arrow keys. Column " +
                        (x + 1) +
                        ", row " +
                        (y + 1) +
                        ".")}
            </div>
            <div className="shopActions">
              {!owned && (
                <span>
                  {lock || s.coins - item.price + " coins left after purchase"}
                </span>
              )}
              {confirm ? (
                <>
                  <button
                    autoFocus
                    key="cancel"
                    disabled={s.busy}
                    onClick={() => setConfirm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="cottageExit"
                    disabled={s.busy}
                    onClick={() => apply("place")}
                  >
                    Confirm purchase
                  </button>
                </>
              ) : (
                <>
                  {s.canUndo && !expansion && (
                    <button disabled={s.busy} onClick={() => apply("undo")}>
                      Undo
                    </button>
                  )}
                  {placed && (
                    <button disabled={s.busy} onClick={() => apply("store")}>
                      Store
                    </button>
                  )}
                  {!(owned && expansion) && (
                    <button
                      className="cottageExit"
                      disabled={s.busy || !!reason || !!lock || !!same}
                      onClick={() =>
                        owned ? apply("place") : setConfirm(true)
                      }
                    >
                      {label}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
