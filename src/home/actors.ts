import type { Scene } from "./scene";
export function stoolX(s: Scene) {
  const t =
    s.motion && !s.seated ? Math.max(0, Math.min(1, (s.time - 0.35) / 0.8)) : 1;
  return Math.round(121 - 17 * t * t * (3 - 2 * t));
}
export function drawFocus(
  c: CanvasRenderingContext2D,
  tiles: readonly { x: number; y: number }[],
  time: number,
) {
  if (!tiles.length) return;
  const xs = tiles.map((t) => 32 + t.x * 16),
    ys = tiles.map((t) => 48 + t.y * 16);
  const d = Math.round(Math.sin(time * 5));
  for (const h of [1, -1])
    for (const v of [1, -1]) {
      const x = h === 1 ? Math.min(...xs) - d : Math.max(...xs) + 15 + d;
      const y = v === 1 ? Math.min(...ys) - d : Math.max(...ys) + 15 + d;
      c.save();
      c.translate(x, y);
      c.scale(h, v);
      c.fillStyle = "#342039";
      c.fillRect(-1, -1, 8, 4);
      c.fillRect(-1, -1, 4, 8);
      c.fillStyle = "#ffcc41";
      c.fillRect(0, 0, 6, 2);
      c.fillRect(0, 0, 2, 6);
      c.fillStyle = "#fffbd2";
      c.fillRect(0, 0, 2, 2);
      c.restore();
    }
}
function byte(c: CanvasRenderingContext2D, s: Scene) {
  const t = s.motion ? s.time : 4;
  const slide = Math.min(1, Math.max(0, (t - 1.15) / 1.2));
  const x = Math.round(stoolX(s) + 14 + 34 * slide);
  const nap = s.asleep && slide === 1;
  const y = Math.round(
    75 +
      45 * slide -
      12 * Math.sin(slide * Math.PI) +
      (nap ? 0 : Math.sin(t * 6) - 2),
  );
  c.save();
  c.translate(x, y);
  function box(color: string, x: number, y: number, w: number, h: number) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  const ink = "#12203b",
    mint = "#55efbf";
  box(ink, -6, -12, 12, 11);
  box(ink, -8, -10, 16, 7);
  box(ink, -1, -16, 2, 6);
  box("#fffcc7", -1, -16, 2, 2);
  box(mint, -5, -11, 10, 9);
  box(mint, -7, -9, 14, 5);
  box("#dcfff5", -4, -11, 7, 1);
  box(ink, -5, -9, 10, 5);
  for (const a of [-3, 2]) {
    box(mint, a, -7, 2, nap || t % 4 > 3.8 ? 1 : 2);
    box(ink, a - 1, -2, 3, 2);
    box(mint, a, -2, 2, 1);
  }
  if (nap) {
    c.translate(7, s.motion ? -Math.floor(t * 3) % 4 : 0);
    box("#cffffb", 0, -16, 4, 1);
    box("#cffffb", 0, -12, 4, 1);
    for (let i = 1; i <= 3; i++) box("#cffffb", 3 - i, -16 + i, 1, 1);
  }
  c.restore();
}
export function drawActors(
  c: CanvasRenderingContext2D,
  s: Scene,
  avatar: HTMLCanvasElement,
) {
  if (s.place === "inside") byte(c, s);
  c.save();
  c.imageSmoothingEnabled = false;
  const step = s.motion && s.walking ? Math.round(Math.sin(s.time * 18)) : 0;
  c.translate(Math.round(s.x), Math.round(s.y));
  c.scale(s.left && !s.resting ? -1 : 1, 1);
  if (!s.resting && !s.seated) {
    c.fillStyle = "#20193856";
    c.fillRect(-7, -3, 14, 3);
  }
  if (s.resting) {
    c.drawImage(avatar, 0, 0, 48, 28, -12, -29, 24, 14);
    c.fillStyle = "#101830";
    for (const x of [-3, 1]) c.fillRect(x, -20, 2, 1);
    const lift = s.motion && Math.sin(s.time * 2) > 0 ? 1 : 0;
    c.fillStyle = "#ae3854";
    c.fillRect(-8, -15 - lift, 16, 2);
    c.fillStyle = "#ffbe7b";
    c.fillRect(-7, -14 - lift, 14, 3);
    c.fillStyle = "#f06759";
    c.fillRect(-7, -11 - lift, 14, 1);
    c.fillStyle = "#fff6cb";
    c.fillRect(8, -30 - lift, 5, 1);
    c.fillRect(8, -26 - lift, 5, 1);
    for (let i = 1; i < 4; i++) c.fillRect(12 - i, -30 - lift + i, 1, 1);
  } else {
    const legs = s.seated ? 4 : 7;
    c.drawImage(avatar, 0, 0, 48, 34, -12, -17 - legs - Math.abs(step), 24, 17);
    for (const side of [0, 1]) {
      const stride = step * (side ? 1 : -1);
      c.drawImage(
        avatar,
        side * 24,
        34,
        24,
        14,
        side * 12 - 12 + stride,
        -legs - Math.abs(step),
        12,
        legs + Math.min(0, stride),
      );
    }
  }
  c.restore();
}
