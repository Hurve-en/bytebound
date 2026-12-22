import type { Scene } from "./scene";
import { stoolX } from "./actors";

export function drawInterior(c: CanvasRenderingContext2D, s: Scene) {
  const ink = "#1c1731",
    gold = "#ffc55b",
    lit = "#fff5bc",
    mint = "#60f7c1",
    wood = "#974a39",
    edge = "#562e38";
  const [wall, trim, plank, rug, accent] = [
    ["#f2ba78", "#9c5245", "#d98953", "#237675", "#61c59f"],
    ["#99d1b5", "#376764", "#b77c54", "#2d607d", "#75e5cf"],
    ["#cb9abc", "#754663", "#ba7464", "#744e86", "#ee91ad"],
  ][s.palette];
  function r(color: string, x: number, y: number, w = 1, h = 1) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function panel(color: string, x: number, y: number, w: number, h: number) {
    r(ink, x, y, w, h);
    r(color, x + 1, y + 1, w - 2, h - 2);
  }
  function glow(x: number, y: number, a: number, b: number, color: string) {
    c.save();
    c.translate(x, y);
    c.scale(a, b);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function tuft(x: number, y: number, a: string, b: string) {
    r(a, x - 5, y - 2, 10, 4);
    r(a, x - 3, y - 5, 6, 6);
    r(a, x - 1, y - 7, 3, 3);
    r(b, x - 4, y - 3, 3, 1);
    r(b, x - 2, y - 5, 3, 1);
    r(b, x + 2, y - 2, 2, 1);
  }
  r("#10152f", 0, 0, 192, 160);
  for (let i = 0; i < 106; i++) {
    const x = (i * 37) % 193,
      y = (i * 73) % 163;
    if (x > 28 && x < 164 && y > 6 && y < 149) continue;
    r("#0a1025", x - 2, y, 4, 18);
    for (let n = 0; n < 3; n++) {
      const w = 3 + n * 3;
      r("#142748", x - w, y + n * 5, w * 2, 6);
      tuft(x, y + 5 * n, "#1e3851", "#2d5362");
    }
  }
  panel(ink, 23, 8, 146, 145);
  r(wall, 32, 14, 128, 34);
  for (let i = 0; i < 16; i++) {
    r(trim, 32 + i * 8, 14, 1, 32);
    r("#ffe5a544", 33 + i * 8, 14, 1, 32);
  }
  panel(wood, 30, 39, 132, 10);
  r("#ffb769", 31, 40, 130);
  for (let j = 0; j < 12; j++) {
    const y = 48 + 8 * j;
    r(trim, 32, y, 128, 8);
    r(plank, 32, y + 1, 128, 7);
    r("#ffcc813f", 32, y + 1, 128);
    for (let x = 32 + ((j * 17) % 31); x < 160; x += 31) {
      r(trim, x, y, 1, 8);
      r("#ffebaa42", x + 1, y + 1, 1, 6);
      if (x < 149) {
        r("#fff3be38", x + 3, y + 3, 7);
        r("#49183233", x + 7, y + 6, 4);
      }
    }
  }
  for (const x of [25, 160]) {
    panel(edge, x, 10, 7, 138);
    r(wood, x + 1, 11, 4, 135);
    r("#db9052", x + 1, 11, 1, 132);
    for (const y of [15, 44, 95, 140]) {
      panel(wood, x - 1, y, 9, 5);
      r(gold, x + 3, y + 2);
    }
  }
  for (const [x, w] of [
    [24, 144],
    [24, 56],
    [96, 72],
  ]) {
    const y = w === 144 ? 8 : 144;
    panel(edge, x, y, w, 8);
    r(wood, x + 1, y + 1, w - 2, 3);
    r("#dfa061", x + 2, y + 1, w - 4);
  }
  for (let j = 0; j < 4; j++) {
    panel(wood, 79 - j, 144 + j * 4, 18 + j * 2, 5);
    r("#efae70", 80 - j, 145 + j * 4, 16 + j * 2);
  }
  // Moonlit garden window
  panel(ink, 62, 15, 30, 24);
  r("#3767ae", 64, 17, 26, 19);
  r("#79b8d2", 64, 26, 26, 9);
  r(lit, 82, 19, 4, 4);
  r("#3767ae", 84, 19, 2, 2);
  for (let i = 0; i < 8; i++)
    tuft(67 + i * 3, 34 + (i % 3), "#195869", "#488d8a");
  r("#312945", 76, 16, 2, 21);
  r("#312945", 64, 25, 26);
  for (const x of [61, 88]) {
    r(rug, x, 15, 5, 23);
    r(accent, x + 1, 16, 2, 21);
    r(gold, x, 29, 5, 2);
  }
  panel(wood, 60, 36, 34, 4);
  r(gold, 61, 37, 32);
  for (let i = 0; i < 12; i++) {
    const x = 35 + i * 11,
      y = 14 + Math.round(Math.sin(i * 0.9) * 2);
    r(edge, x, y, 2, 3);
    r(lit, x, y + 2, 2, 2);
    glow(x + 1, y + 3, 6, 6, "#ffdc6b6a");
  }
  // Pendulum clock
  panel(edge, 132, 19, 12, 17);
  panel(lit, 133, 20, 10, 10);
  r(ink, 137, 22, 1, 4);
  r(ink, 137, 25, 3);
  r(gold, 137, 30, 1, 4);
  r(gold, 136, 33, 3, 2);
  // floor textiles
  panel(rug, 64, 80, 48, 32);
  for (const y of [82, 109]) r(accent, 66, y, 44);
  for (const x of [66, 109]) r(accent, x, 82, 1, 28);
  for (let i = 0; i < 8; i++) {
    for (const x of [62, 112]) r(lit, x, 82 + 4 * i, 2, 2);
    for (const y of [84, 106]) r(gold, 69 + 5 * i, y, 2, 2);
  }
  for (let i = -8; i <= 8; i++) {
    const w = 9 - Math.abs(i);
    r(accent, 88 - w, 96 + i, 2 * w);
    if (w > 3) r(rug, 91 - w, 96 + i, 2 * w - 6);
  }
  r(gold, 87, 92, 2, 9);
  r(gold, 84, 95, 8, 3);
  r(lit, 87, 95, 2, 3);

  // bed
  panel(edge, 32, 41, 32, 39);
  panel(wood, 34, 43, 28, 9);
  for (const x of [32, 59]) {
    panel(wood, x, 40, 5, 10);
    r(gold, x + 1, 41, 3, 2);
  }
  panel(lit, 34, 49, 28, 25);
  panel("#e5ac86", 39, 49, 18, 9);
  r("#fff6cb", 40, 50, 16, 5);
  panel("#ae3854", 34, 57, 28, 18);
  r("#f06759", 36, 58, 23, 14);
  r("#ffbe7b", 35, 58, 26, 3);
  for (const x of [38, 46, 54]) {
    r(gold, x, 65, 3, 1);
    r(gold, x + 1, 64, 1, 3);
  }
  panel(wood, 33, 72, 30, 6);
  r("#ffc072", 34, 73, 28);
  // workstation
  panel(edge, 96, 48, 32, 16);
  panel(wood, 96, 51, 32, 10);
  r("#ffc074", 97, 52, 30, 5);
  panel(ink, 100, 33, 21, 18);
  r("#357589", 101, 34, 19, 15);
  r("#192a49", 102, 35, 17, 13);
  for (let i = 0; i < 5; i++)
    r(i % 2 ? mint : gold, 104 + (i % 3), 37 + i * 2, 4 + i * 2);
  r(ink, 108, 51, 5, 2);
  r(ink, 105, 53, 11);
  panel(ink, 102, 54, 16, 5);
  for (let i = 0; i < 7; i++) r(mint, 103 + 2 * i, 55, 1, 2);
  r(lit, 122, 50, 4, 5);
  r("#7c4534", 123, 50, 2);
  // lamp
  panel(edge, 146, 59, 12, 5);
  r(ink, 150, 39, 4, 21);
  r(gold, 151, 40, 1, 20);
  for (let j = 0; j < 5; j++) {
    panel(s.light ? lit : trim, 147 - j, 32 + j * 3, 10 + j * 2, 5);
  }
  r(s.light ? gold : wood, 144, 47, 16, 1);
  // fern
  panel(wood, 146, 87, 12, 9);
  panel("#da684e", 145, 85, 14, 5);
  r("#ffaa53", 148, 90, 2, 4);
  for (let i = 0; i < 5; i++) {
    const x = 146 + i * 3;
    tuft(x, 82 + Math.abs(i - 2), "#105c51", "#4cbb6f");
    tuft(x, 78 + Math.abs(i - 2) * 2, "#228660", "#aadc60");
    if (s.watered && i % 2) {
      r("#fc6583", x - 1, 72, 3, 3);
      r(lit, x, 73);
    }
  }
  // books
  panel(wood, 32, 101, 16, 27);
  for (let j = 0; j < 2; j++) {
    const y = 104 + j * 10;
    r(ink, 34, y, 12, 9);
    for (let i = 0; i < 4; i++) {
      const x = 34 + i * 3,
        h = 8 - ((i + j) % 3);
      r([accent, "#d4565a", gold, "#658cce"][(i + j) % 4], x, y + 9 - h, 2, h);
      r(lit, x, y + 10 - h, 2);
    }
  }
  panel("#d16e47", 36, 95, 8, 6);
  tuft(40, 94, "#377753", "#a9e65a");
  panel(ink, 144, 115, 16, 10);
  r("#355376", 145, 116, 14, 7);
  r(mint, 146, 121, 12);
  r(mint, 150, 123, 4);
  if (!s.light) r("#1c24556b", 24, 14, 144, 130);
  else glow(151, 51, 42, 58, "#ffdc627a");
  glow(109, 47, 19, 17, "#40ffdc25");

  return (target: CanvasRenderingContext2D, s: Scene) => {
    c = target;
    for (let i = 0; i < 28; i++) {
      const a = s.motion ? s.time + i : i;
      const x =
          (i % 2 ? 173 : 6) + ((i * 17) % 13) + Math.round(Math.sin(a) * 3),
        y = ((i * 43) % 153) + Math.round(3 * Math.cos(a));
      if (Math.sin(a) > 0.1) {
        glow(x, y, 5, 5, "#5fffba66");
        r(mint, x, y);
      }
    }
    const chair = stoolX(s);
    for (const x of [chair - 5, chair + 2]) panel(wood, x, 70, 4, 8);
    panel(wood, chair - 7, 66, 14, 8);
    r(accent, chair - 6, 67, 12, 4);
    r(lit, chair - 5, 67, 10);

    if (!s.light) r("#1c24556b", chair - 7, 66, 14, 12);
  };
}
