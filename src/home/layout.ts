import type { House, Scene } from "./scene";
import { drawPiece, drawNook, drawBayWindow } from "./shopArt";
import { drawInterior } from "./interior";
import { drawExterior } from "./exterior";
import { size, type Placement } from "./catalog";
import { placementError } from "./placement";
export { placementError };
export function backdrop(
  ctx: CanvasRenderingContext2D,
  s: Scene,
  expanded: boolean,
) {
  if (s.place === "nook") {
    drawNook(ctx, s);
    return () => {};
  }
  if (s.place === "outside") {
    const animate = drawExterior(ctx, s);
    if (expanded) drawBayWindow(ctx);
    return animate;
  }
  const animate = drawInterior(ctx, s);
  if (expanded) {
    ctx.fillStyle = "#26182f";
    ctx.fillRect(24, 94, 13, 19);
    ctx.fillStyle = "#b46947";
    ctx.fillRect(25, 95, 11, 17);
    ctx.fillStyle = "#583743";
    ctx.fillRect(26, 96, 9, 15);
    ctx.fillStyle = "#ffdc84";
    ctx.fillRect(27, 97, 7, 13);
    ctx.fillStyle = "#174255";
    ctx.fillRect(29, 103, 4, 1);
    for (const d of [-1, 1]) ctx.fillRect(30, 103 + d, 1, 1);
  }
  return animate;
}
export function drawLayout(ctx: CanvasRenderingContext2D, s: Scene) {
  for (const p of s.layout ?? []) {
    if (p.room !== s.place) continue;
    const x = (p.room === "inside" ? 32 : 64) + 16 * p.x,
      y = (p.room === "inside" ? 48 : 64) + 16 * p.y;
    drawPiece(ctx, p.id, x, y, p.rotated, s.time, p.active);
  }
}
export function drawPreview(
  ctx: CanvasRenderingContext2D,
  house: House,
  p: Placement,
  exterior = false,
  expanded = false,
) {
  const upgrade = p.id === "nook";
  const scene: Scene = {
    ...house,
    place: upgrade ? (exterior ? "outside" : "nook") : p.room,
    time: 3,
    motion: false,
    x: 0,
    y: 0,
    left: false,
    seated: false,
    resting: false,
    walking: false,
    layout: upgrade
      ? house.layout
      : [...(house.layout ?? []).filter((q) => q.id !== p.id), p],
  };
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  backdrop(ctx, scene, upgrade || expanded)(ctx, scene);
  drawLayout(ctx, scene);
  if (!upgrade) {
    const { w, h } = size(p);
    const x = (p.room === "inside" ? 32 : 64) + 16 * p.x,
      y = (p.room === "inside" ? 48 : 64) + 16 * p.y;
    const error = placementError(house, p);
    ctx.strokeStyle = error ? "#ff5267" : "#83ffca";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w * 16 - 1, h * 16 - 1);
    if (error) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 16, y + h * 16);
      ctx.moveTo(x + w * 16, y);
      ctx.lineTo(x, y + h * 16);
      ctx.stroke();
    }
  }
  ctx.restore();
}
