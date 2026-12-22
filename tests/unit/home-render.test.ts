import { expect, test, vi } from "vitest";
import { drawActors } from "../../src/home/actors";
import { drawInterior } from "../../src/home/interior";
import { drawExterior } from "../../src/home/exterior";
import { starterHouse, type Scene } from "../../src/home/scene";

function context() {
  return {
    fillRect: vi.fn(),
    drawImage: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    createRadialGradient: () => ({ addColorStop: vi.fn() }),
  } as unknown as CanvasRenderingContext2D;
}
const scene: Scene = {
  ...starterHouse(),
  place: "inside",
  time: 3,
  motion: true,
  x: 48,
  y: 72,
  walking: false,
  left: false,
  seated: false,
  resting: true,
};

test("sleep keeps the head above the quilt from either approach", () => {
  const avatar = {} as HTMLCanvasElement;
  for (const left of [true, false]) {
    const ctx = context();
    drawActors(ctx, { ...scene, left }, avatar);
    expect(ctx.rotate).not.toHaveBeenCalled();
    const [, , , , height, dx, dy, w, h] = vi.mocked(ctx.drawImage).mock
      .calls[0] as unknown as [HTMLCanvasElement, ...number[]];
    expect(height).toBeLessThan(48);
    expect(scene.x + dx + w / 2).toBe(48);
    expect(scene.y + dy + h).toBe(57);
  }
});

for (const place of ["inside", "outside"] as const) {
  test(place + " animation reuses the backdrop", () => {
    const base = context(),
      frame = context();
    const draw = place === "inside" ? drawInterior : drawExterior;
    const animate = draw(base, { ...scene, place });
    const count = vi.mocked(base.fillRect).mock.calls.length;
    for (const time of [4, 5, 6]) animate(frame, { ...scene, place, time });
    expect(base.fillRect).toHaveBeenCalledTimes(count);
    expect(vi.mocked(frame.fillRect).mock.calls.length).toBeGreaterThan(0);
    expect(vi.mocked(frame.fillRect).mock.calls.length).toBeLessThan(count);
  });
}
