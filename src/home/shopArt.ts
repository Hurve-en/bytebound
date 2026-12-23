import type { Product } from "./catalog";
import type { Scene } from "./scene";

const ink = "#18162e",
  gold = "#ffbc55",
  cream = "#fff5be",
  oak = "#9b4b38",
  cherry = "#522438",
  mint = "#70ffd2";
function brushes(ctx: CanvasRenderingContext2D) {
  function box(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function panel(x: number, y: number, w: number, h: number, color: string) {
    box(x, y, w, h, ink);
    box(x + 1, y + 1, w - 2, h - 2, color);
  }
  function glow(x: number, y: number, r: number, color: string) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color + "80");
    g.addColorStop(1, color + "00");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  return { box, panel, glow };
}

export function drawPiece(
  ctx: CanvasRenderingContext2D,
  id: Product,
  x: number,
  y: number,
  rotated: boolean,
  time: number,
  active: boolean,
) {
  const { box, panel, glow } = brushes(ctx);
  ctx.save();
  ctx.translate(x, y);
  if (id === "firefly") {
    panel(5, 0, 6, 6, gold);
    panel(3, 3, 10, 12, active ? "#bb652b" : "#205369");
    box(4, 4, 8, 1, gold);
    box(5, 6, 1, 4, cream);
    for (let i = 0; i < 3; i++) {
      const a = time * 2 + i * 2;
      box(
        8 + Math.round(2 * Math.cos(a)),
        8 + Math.round(2 * Math.sin(a)),
        1,
        1,
        active ? cream : mint,
      );
    }
    panel(2, 12, 12, 4, oak);
    box(4, 13, 8, 1, gold);
    if (active) glow(8, 8, 12, gold);
  } else if (id === "fern") {
    panel(4, 9, 8, 7, "#c57437");
    panel(3, 8, 10, 4, gold);
    box(5, 9, 2, 5, cream);
    for (let i = 0; i < 3; i++) {
      const dx = i * 2;
      for (const side of [-1, 1]) {
        const a = side < 0 ? 1 + dx : 11 - dx;
        box(a, 5 - dx, 4, 4, "#115445");
        box(a, 4 - dx, 4, 2, "#54bc67");
        box(a + 1, 4 - dx, 2, 1, "#b9ef7d");
        box(side === 1 ? a - 1 : a + 2, 6 - dx, 3, 2, "#288551");
      }
    }
    if (active)
      for (const a of [2, 7, 12]) {
        box(a, 3, 3, 3, "#fb5976");
        box(a + 1, 4, 1, 1, cream);
      }
  } else if (id === "bench") {
    if (rotated) {
      ctx.translate(16, 0);
      ctx.rotate(Math.PI / 2);
    }
    for (const a of [3, 25]) panel(a, 9, 4, 7, oak);
    panel(2, 1, 28, 10, oak);
    box(3, 2, 26, 1, "#ef9f58");
    box(4, 5, 24, 1, cherry);
    panel(1, 7, 30, 6, "#ac5031");
    for (const a of [4, 16]) {
      panel(a, 6, 12, 5, active ? "#cb5952" : "#1c9886");
      box(a + 1, 7, 10, 1, active ? "#ffbb8c" : mint);
      box(a + 5, 8, 2, 1, cream);
    }
    for (const a of [0, 28]) panel(a, 6, 4, 6, gold);
  } else if (id === "aquarium") {
    panel(0, 0, 48, 16, "#165284");
    box(1, 1, 46, 1, mint);
    box(1, 3, 46, 3, "#278aa1");
    box(1, 13, 46, 2, oak);
    box(1, 12, 46, 1, gold);
    for (const a of [3, 5, 39, 42])
      box(a, 7 + (a % 4), 2, 6 - (a % 4), "#51dfa4");
    if (active) for (const a of [9, 24, 39]) glow(a, 6, 14, mint);
    for (let i = 0; i < 4; i++) {
      const t = time * 1.25 + i * 3;
      const a = 8 + i * 9 + Math.round(4 * Math.sin(t)),
        b = 4 + (i % 2) * 4 + Math.round(Math.cos(t));
      const side = Math.cos(t) > 0 ? 1 : -1;
      box(a - 1, b - 1, 4, 3, [gold, "#ff8891", mint, cream][i]);
      box(a - 3 * side, b - 1, 1, 3, cream);
      box(a + side, b, 1, 1, ink);
      box(a + 3 * side, 10 - Math.floor((time * 4 + 2 * i) % 8), 1, 1, cream);
    }
  } else if (id === "nook") {
    ctx.translate(-38, -45);
    drawBayWindow(ctx);
  }
  ctx.restore();
}

export function drawBayWindow(ctx: CanvasRenderingContext2D) {
  const { panel, box, glow } = brushes(ctx);
  panel(39, 50, 30, 25, cherry);
  for (let j = 0; j < 3; j++) {
    panel(43 - j * 2, 45 + j * 2, 22 + j * 4, 5, "#31677d");
    box(44 - j * 2, 46 + j * 2, 20 + j * 4, 1, "#75cdbf");
  }
  for (const x of [41, 49, 59]) {
    const w = x === 49 ? 10 : 8;
    panel(x, 54, w, 16, oak);
    box(x + 2, 56, w - 4, 11, gold);
    box(x + 2, 56, w - 4, 5, cream);
    box(x + 1, 61, w - 2, 1, oak);
  }
  glow(54, 61, 15, gold);
  panel(40, 70, 28, 7, oak);
  box(41, 71, 26, 1, "#e19a51");
  for (let i = 0; i < 8; i++) {
    const x = 42 + 3 * i,
      y = 66 + (i % 2);
    box(x - 1, y + 1, 5, 3, "#237456");
    box(x, y + 1, 2, 1, mint);
    box(x, y - 1, 3, 3, i % 2 ? "#f5647c" : "#d1aaff");
    box(x + 1, y, 1, 1, cream);
  }
}

export function drawNook(ctx: CanvasRenderingContext2D, s: Scene) {
  const { panel, box, glow } = brushes(ctx);
  const [plank, rug, accent] = [
    ["#db8b53", "#196673", mint],
    ["#b77c54", "#24535f", "#8fefa4"],
    ["#ba7464", "#693960", "#f9a1cf"],
  ][s.palette];
  box(0, 0, 192, 160, "#10152f");
  for (let i = 0; i < 120; i++) {
    const x = (i * 71 + i * i * 3) % 192,
      y = (i * 53 + i * i * 7) % 160;
    box(x, y, 1, 1, i % 4 ? "#404972" : "#ffd580");
    if (y < 24) continue;
    for (let k = 0; k < 5; k++) {
      box(x - k * 2, y + k * 3, 1 + 4 * k, 5, "#122b46");
      box(x - k * 2, y + k * 3, 3 + k, 2, "#1e4954");
    }
  }
  panel(56, 23, 80, 113, cherry);
  panel(58, 25, 76, 109, oak);
  panel(63, 29, 66, 100, cherry);
  for (let i = 0; i < 8; i++) {
    const y = 64 + i * 8;
    box(64, y, 64, 7, plank);
    box(64, y, 64, 1, "#ffc478");
    for (let x = 67 + ((i * 13) % 30); x < 128; x += 32) box(x, y, 1, 7, oak);
  }
  for (const x of [64, 112]) {
    for (let i = 0; i < 4; i++) {
      const y = 30 + 8 * i;
      box(x, y, 16, 7, ink);
      for (let j = 0; j < 5; j++) {
        const h = 4 + ((i * 3 + j + x) % 3);
        box(
          x + 1 + 3 * j,
          y + 7 - h,
          2,
          h,
          [accent, "#e56950", gold, "#a694e5", "#2cb4af"][(i * 2 + j + x) % 5],
        );
        box(x + 1 + 3 * j, y + 6 - h, 2, 1, cream);
      }
      box(x, y + 7, 16, 1, plank);
    }
  }
  panel(80, 29, 32, 30, "#265589");
  box(81, 30, 30, 10, "#263360");
  box(98, 33, 7, 7, cream);
  box(96, 31, 7, 7, "#263360");
  for (let i = 0; i < 8; i++) box(82 + ((13 * i) % 26), 31 + i * 2, 1, 1, mint);
  for (let i = 0; i < 4; i++)
    box(81 + i * 8, 49 - (i % 2) * 4, 7, 9 + (i % 2) * 4, "#12334e");
  box(95, 30, 2, 28, oak);
  box(81, 43, 30, 2, oak);
  for (const x of [80, 107]) {
    box(x, 30, 5, 27, rug);
    box(x, 46, 5, 2, gold);
    box(x + 2, 31, 1, 24, accent);
  }
  panel(79, 57, 34, 6, plank);
  panel(73, 75, 46, 40, rug);
  for (const y of [77, 112]) box(75, y, 42, 1, accent);
  for (const x of [75, 116]) box(x, 77, 1, 36, accent);
  for (let k = -8; k <= 8; k++) {
    const w = 9 - Math.abs(k);
    box(96 - w, 95 + k, w * 2, 1, accent);
    if (w > 3) box(99 - w, 95 + k, w * 2 - 6, 1, rug);
  }
  for (const x of [60, 131]) {
    box(x, 26, 1, 21, ink);
    panel(x - 2, 46, 5, 9, gold);
    box(x, 48, 1, 5, cream);
    glow(x, 50, 21, gold);
  }
  for (let i = 0; i < 4; i++) {
    const x = 80 - i,
      y = 124 + i * 4;
    panel(x, y, 16 + 2 * i, 5, oak);
    box(x + 1, y + 1, 14 + 2 * i, 1, gold);
  }
  for (let i = 0; i < 3; i++)
    box(83 + i * 2, 118 + i * 2, 10 - i * 4, 2, cream);
}
