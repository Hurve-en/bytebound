import type { Scene } from "./scene";

export function drawExterior(ctx: CanvasRenderingContext2D, s: Scene) {
  const stars: number[][] = [];
  const ink = "#0b1029",
    pine = "#0e2739",
    leaf = "#24605c",
    tip = "#58b29b",
    mint = "#9bf5d2";
  const [bright, glow, shade] = [
    ["#fff3ad", "#ffb45f", "#db6550"],
    ["#deffed", "#73f9cc", "#329c9e"],
    ["#ffe5fa", "#e5a0ff", "#9560ce"],
  ][s.palette];
  // Reset the seed on rebuild so textures stay fixed while lights move.
  let seed = 728;
  function rand(n: number) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed * n) / 2147483647);
  }
  function box(x: number, y: number, w: number, h: number, c: string) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  }
  function oval(x: number, y: number, w: number, h: number, c: string) {
    for (let i = -h; i <= h; i++) {
      const r = Math.round(w * Math.sqrt(1 - (i / (h + 0.25)) ** 2));
      box(x - r, y + i, r * 2 + 1, 1, c);
    }
  }
  function halo(x: number, y: number, r: number, c: string) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c + "88");
    g.addColorStop(1, c + "00");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 6; i++)
    box(
      0,
      i * 9,
      192,
      10,
      ["#101735", "#17214c", "#232f60", "#344177", "#4a5588", "#756d9a"][i],
    );
  for (let i = 0; i < 82; i++) {
    const x = rand(192),
      y = rand(37);
    if (i % 9 === 0 && y < 20 && Math.abs(x - 29) > 10) stars.push([x, y, i]);
    box(x, y, 1, 1, i % 3 ? "#718bb9" : mint);
  }
  halo(29, 14, 22, mint);
  oval(29, 14, 9, 9, mint);
  oval(28, 13, 8, 8, "#fffad5");
  oval(33, 11, 8, 8, "#1b2a52");
  // Stagger distant evergreens and dark foreground trunks.
  for (let layer = 0; layer < 3; layer++) {
    const color = ["#202c57", "#112341", ink][layer];
    for (let x = -5; x < 203; x += 8 + layer * 7) {
      const y = 18 + rand(14) + layer * 6;
      box(x - 2, y + 9, 5, 75 - y, color);
      for (let k = 0; k < 4; k++) {
        for (let j = 0; j < 8; j++) {
          const width = k * 2 + j + rand(2);
          box(x - width, y + k * 9 + j * 2, 2 * width + 1, 3, color);
        }
      }
    }
  }
  box(0, 75, 192, 85, pine);
  oval(95, 119, 100, 53, "#133c48");
  oval(91, 116, 86, 39, "#194c4d");
  for (let i = 0; i < 610; i++) {
    const x = rand(192),
      y = 76 + rand(84),
      color = [pine, "#163d44", leaf, "#2e7465"][rand(4)];
    box(x, y, 2 + rand(4), 1, color);
    if (i % 4 === 0) {
      box(x - 1, y - 1, 1, 1, color);
      box(x + 2, y - 2, 1, 2, color);
    }
  }
  // Curved flagstone path
  for (let i = 0; i < 12; i++) {
    const x = 88 + Math.round(13 * Math.sin(i * 0.46)),
      y = 80 + i * 7;
    for (let k = -1; k < 2; k++) {
      const a = x + k * 10 + rand(3),
        b = y + rand(2);
      oval(a, b + 1, 5, 3, pine);
      oval(a, b, 5, 3, "#303957");
      oval(a, b - 1, 5, 2, ["#536081", "#495675", "#566d82"][rand(3)]);
      box(a - 3, b - 3, 5, 1, "#8297aa");
      box(a + 1, b, 2, 1, "#394861");
    }
  }
  // Timber siding, posts, foundation
  box(32, 43, 128, 37, ink);
  for (let i = 0; i < 6; i++) {
    const y = 48 + i * 5;
    box(34, y, 124, 4, i < 2 ? "#49304a" : "#804357");
    box(34, y, 124, 1, i < 2 ? "#56334c" : "#ac605b");
    for (let j = 0; j < 9; j++)
      box(34 + rand(117), y + 2, 2 + rand(6), 1, "#673750");
  }
  for (let x = 33; x < 158; x += 10) box(x, 76, 9, 3, "#44425d");
  for (const x of [33, 70, 102, 154]) {
    box(x, 49, 5, 31, "#2a1b35");
    box(x + 1, 50, 2, 26, "#a75648");
  }
  // Chimney and receiver
  box(130, 10, 12, 23, ink);
  for (let j = 0; j < 5; j++) {
    box(131, 11 + j * 4, 10, 3, "#8a5162");
    box(134 + (j % 2) * 3, 11 + j * 4, 1, 3, "#482942");
  }
  box(128, 8, 16, 5, ink);
  box(129, 9, 14, 2, "#8691b6");
  box(138, 2, 1, 6, mint);
  box(134, 4, 9, 1, "#7896ac");
  box(137, 1, 3, 2, glow);
  halo(138, 2, 5, glow);
  // Scalloped slate shingles
  box(25, 45, 142, 6, ink);
  for (let row = 0; row < 6; row++) {
    const x = 41 - row * 3,
      y = 16 + row * 5;
    box(x - 1, y - 1, 194 - 2 * x, 7, ink);
    for (let a = x; a < 192 - x - 5; a += 7) {
      const c = ["#254b68", "#315678", "#2d4367", "#2a5074"][rand(4)];
      box(a, y, 7, 4, c);
      box(a + 1, y + 4, 5, 1, c);
      box(a, y, 6, 1, "#51839b");
      box(a, y + 1, 1, 3, "#192d55");
    }
    for (const a of [x, 188 - x]) {
      box(a, y, 4, 5, leaf);
      box(a, y, 3, 3, tip);
    }
  }
  box(40, 14, 112, 3, leaf);
  box(40, 14, 112, 1, mint);
  box(25, 46, 142, 2, tip);
  // Gable with a round attic window
  for (let row = 0; row < 22; row++) {
    const w = row + 3,
      y = 7 + row * 2;
    box(88 - w, y, 2 * w + 1, 4, ink);
    box(90 - w, y + 1, 2 * w - 3, 3, tip);
    box(91 - w, y + 1, 2 * w - 5, 1, mint);
    if (w >= 6) box(93 - w, y + 2, 2 * w - 9, 3, "#492841");
  }
  oval(88, 36, 10, 10, ink);
  oval(88, 36, 8, 8, "#c57962");
  oval(88, 36, 7, 7, glow);
  oval(88, 36, 5, 5, bright);
  box(87, 28, 2, 16, "#6b3840");
  box(80, 35, 16, 2, "#6b3840");
  halo(88, 36, 15, glow);
  for (const x of [52, 138]) {
    box(x - 11, 53, 22, 19, ink);
    box(x - 9, 55, 18, 15, shade);
    box(x - 8, 56, 16, 13, glow);
    box(x - 7, 58, 14, 10, bright);
    box(x - 1, 54, 2, 17, "#723548");
    box(x - 9, 61, 18, 2, "#723548");
    box(x - 12, 71, 24, 3, ink);
    box(x - 11, 71, 22, 1, "#eb9476");
    halo(x, 63, 19, glow);
  }
  oval(88, 61, 12, 11, ink);
  box(76, 61, 25, 19, ink);
  oval(88, 61, 9, 9, leaf);
  box(79, 61, 19, 18, leaf);
  for (let x = 80; x < 98; x += 4) box(x, 61, 1, 17, pine);
  oval(88, 60, 5, 5, ink);
  oval(88, 60, 3, 3, bright);
  box(94, 69, 2, 2, glow);
  box(74, 79, 29, 4, ink);
  box(75, 79, 27, 2, "#b17a69");
  box(119, 52, 2, 10, ink);
  box(115, 60, 10, 13, ink);
  box(117, 62, 6, 9, s.porch ? glow : "#425373");
  if (s.porch) {
    box(118, 63, 4, 6, bright);
    halo(120, 81, 19, shade);
  }
  oval(172, 120, 28, 15, ink);
  oval(172, 120, 27, 14, "#51758b");
  oval(172, 121, 26, 12, "#28758c");
  oval(172, 120, 25, 10, "#194677");
  const waves = Array.from({ length: 22 }, () => [
    151 + rand(35),
    114 + rand(14),
    2 + rand(4),
  ]);
  for (const x of [165, 176]) {
    const y = x === 165 ? 126 : 115;
    oval(x, y, 4, 2, leaf);
    box(x - 3, y - 1, 6, 1, tip);
    box(x, y, 4, 1, "#194677");
    box(x - 2, y - 3, 5, 2, "#e77ba9");
    box(x - 1, y - 4, 3, 2, "#ffdfd1");
  }
  function flower(x: number, y: number, c: string) {
    box(x, y, 1, 7, tip);
    box(x - 2, y + 3, 2, 2, leaf);
    box(x + 1, y + 4, 2, 1, mint);
    box(x - 1, y - 2, 3, 5, c);
    box(x - 2, y - 1, 5, 3, c);
    box(x, y, 1, 1, "#fff8b0");
  }
  function bush(x: number, y: number) {
    oval(x, y, 9, 7, ink);
    oval(x, y - 2, 8, 6, pine);
    for (let i = 0; i < 14; i++) {
      const a = x + rand(14) - 7,
        b = y - 7 + rand(7);
      box(a, b, 3, 2, i % 3 ? leaf : "#1d464b");
      if (i % 3 === 0) box(a, b - 1, 2, 1, tip);
    }
  }
  for (const x of [2, 188]) {
    box(x - 4, 32, 9, 70, ink);
    for (let i = 0; i < 11; i++) bush(x + rand(20) - 10, 25 + i * 4);
    for (let i = 0; i < 16; i++) {
      const y = 72 + i * 6;
      if (x === 188 && y > 100 && y < 141) continue;
      bush(x + (x === 2 ? 1 : -1) * rand(24), y);
    }
  }
  for (let i = 0; i < 24; i++) {
    const x = i * 9;
    if (x < 67 || x > 105) bush(x, 154 + rand(8));
  }
  for (const x of [24, 33, 42, 56, 138, 152, 161, 173]) bush(x, 78);
  const petals = ["#ed7f99", "#b697fb", "#ffbd58", "#f9dce9"];
  for (let i = 0; i < 38; i++) {
    const x = rand(2) ? rand(29) : 164 + rand(28),
      y = 75 + rand(79);
    if (x > 160 && y > 95 && y < 138) continue;
    flower(x, y, petals[rand(4)]);
  }
  oval(37, 106, 10, 4, pine);
  for (let i = 0; i < 7; i++)
    flower(28 + i * 3, 95 + (i % 3) * 3, petals[i % 4]);

  const fireflies = Array.from({ length: 14 }, () => [
    8 + rand(176),
    65 + rand(86),
  ]);
  return (target: CanvasRenderingContext2D, scene: Scene) => {
    ctx = target;
    const t = scene.time;
    for (const [x, y, i] of stars)
      if (Math.sin(t + i) > 0) {
        box(x - 1, y, 3, 1, tip);
        box(x, y - 1, 1, 3, tip);
        box(x, y, 1, 1, mint);
      }
    if (scene.porch) halo(120, 67, 26 + Math.round(Math.sin(t * 2)), glow);
    for (let i = 0; i < waves.length; i++) {
      const [x, y, w] = waves[i];
      if (
        (Math.abs(y - 115) <= 4 && Math.abs(x - 176) < 9) ||
        (Math.abs(y - 126) <= 4 && Math.abs(x - 165) < 9)
      )
        continue;
      box(
        x + Math.round(Math.sin(t * 2 + i)),
        y,
        w,
        1,
        i % 4 ? "#428baf" : mint,
      );
    }
    const r = 2 + (Math.floor(t * 4) % 7);
    for (const d of [-1, 1]) {
      box(154 - r, 120 + d * Math.floor(r / 2), r * 2, 1, "#85ccdd");
      box(154 + d * r, 119, 1, 3, "#85ccdd");
    }
    if (scene.watered) {
      for (const x of [32, 39, 46]) {
        const y = 90 + Math.round(Math.sin(t * 2 + x));
        flower(x, y + 4, "#ff91c6");
        box(x, y - 3, 1, 5, mint);
        box(x - 1, y - 1, 3, 1, mint);
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = fireflies[i][0] + Math.round(3 * Math.sin(t + i));
      const y = fireflies[i][1] + Math.round(2 * Math.cos(t * 1.3 + i));
      if (Math.sin(t * 1.7 + i) > -0.5) {
        halo(x, y, 5, "#ffc857");
        box(x, y, 1, 1, "#fff8ae");
      }
    }
  };
}
