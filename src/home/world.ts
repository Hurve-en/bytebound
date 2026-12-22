import { hitTest } from "./grid";
import { drawActors, drawFocus } from "./actors";
import { drawInterior } from "./interior";
import { drawExterior } from "./exterior";
import type { House, Scene } from "./scene";
import type { Point, Place } from "./grid";
import type { Visit } from "./session";

const dirs: Record<string, Point> = {
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};
const keys: Record<string, string> = {
  arrowleft: "a",
  arrowright: "d",
  arrowup: "w",
  arrowdown: "s",
};
type Driver = {
  opts: Visit;
  read: () => {
    point: Point;
    place: Place;
    pose: string;
    house: House;
    focus?: { tiles: readonly Point[] };
    queued: boolean;
  };
  walk: (p: Point) => void;
  step: (p?: Point) => Point;
  arrive: () => void;
  visibility: () => void;
  interact: () => void;
};
export function connectWorld(d: Driver) {
  let stop = () => {};
  return (canvas: HTMLCanvasElement | null) => {
    stop();
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    const avatar = document.createElement("canvas");
    avatar.width = avatar.height = 48;
    const dialog = canvas.closest("dialog")!;
    const events = new AbortController();
    const signal = events.signal;
    let held = "",
      press = "",
      frame = 0,
      prev = -1,
      left = false,
      started = -1000,
      place = d.read().place;
    let from = d.read().point;
    let position = from;
    function release() {
      held = press = "";
    }
    window.addEventListener("blur", release, { signal });
    document.addEventListener(
      "visibilitychange",
      () => {
        release();
        d.visibility();
      },
      { signal },
    );
    dialog.addEventListener(
      "keydown",
      (e) => {
        if (
          e.ctrlKey ||
          e.metaKey ||
          e.altKey ||
          dialog.querySelector("#homeItems")
        )
          return;
        const key = e.key.toLowerCase();
        const move = keys[key] ?? key;
        if (Object.hasOwn(dirs, move)) {
          e.preventDefault();
          if (!e.repeat) {
            held = press = move;
            canvas.focus({ preventScroll: true });
          }
        } else if (key === "e" || (key === " " && e.target === canvas)) {
          e.preventDefault();
          if (!e.repeat) {
            release();
            d.interact();
          }
        }
      },
      { signal },
    );
    dialog.addEventListener(
      "keyup",
      (e) => {
        const key = e.key.toLowerCase();
        if ((keys[key] ?? key) === held) held = "";
      },
      { signal },
    );
    canvas.addEventListener(
      "click",
      (e) => {
        release();
        canvas.focus({ preventScroll: true });
        const rect = canvas.getBoundingClientRect();
        const tile = hitTest(
          d.read().place,
          ((e.clientX - rect.left) * 192) / rect.width,
          ((e.clientY - rect.top) * 160) / rect.height,
        );
        if (tile) d.walk(tile);
      },
      { signal },
    );
    const origin = performance.now();
    const backdrop = document.createElement("canvas");
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    const base = backdrop.getContext("2d")!;
    let animate: ReturnType<typeof drawInterior>;
    let cachedHouse: House | undefined;
    let last = -Infinity;
    let moving = false;
    let previousPose = "";
    const duration = 145;
    function tick(now: number) {
      frame = requestAnimationFrame(tick);

      const state = d.read();
      if (place !== state.place) {
        place = state.place;
        from = position = state.point;
        cachedHouse = undefined;
        moving = false;
        started = -1000;
        release();
      }
      const motion = d.opts.motion;
      if (
        !moving &&
        !press &&
        !held &&
        !state.queued &&
        cachedHouse === state.house &&
        previousPose === state.pose &&
        (!motion || now - last < 1000 / 24)
      )
        return;
      last = now;
      if (now - started >= duration) {
        d.arrive();
        if (place !== d.read().place || !canvas!.isConnected) return;
        if (press || held || d.read().queued) {
          from = position;
          position = d.step(dirs[press || held]);
          press = "";
          started = moving ? Math.max(started + duration, now - 32) : now;
          moving = true;
          if (from.x !== position.x) left = position.x < from.x;
        } else moving = false;
      }
      const { pose, focus, house } = d.read();
      const t = motion ? Math.min(1, (now - started) / duration) : 1;
      const seated = pose === "chair",
        resting = pose === "bed";
      const time = motion ? (now - origin) / 1000 : 0;
      const s: Scene = {
        ...house,
        time,
        motion,
        place,
        left,
        seated,
        resting,
        walking: t < 1 && from !== position,
        x: seated
          ? 104
          : resting
            ? 48
            : 40 + Math.round(16 * (from.x + (position.x - from.x) * t)),
        y: seated
          ? 77
          : resting
            ? 72
            : 61 + Math.round(16 * (from.y + (position.y - from.y) * t)),
      };
      const sprite = resting ? 22 : Math.floor(time * 7);
      if (sprite !== prev) {
        d.opts.avatar(avatar, sprite);
        prev = sprite;
      }
      if (house !== cachedHouse) {
        base.clearRect(0, 0, backdrop.width, backdrop.height);
        animate =
          place === "inside" ? drawInterior(base, s) : drawExterior(base, s);
        cachedHouse = house;
      }
      ctx.drawImage(backdrop, 0, 0);
      animate(ctx, s);
      if (focus && !pose) drawFocus(ctx, focus.tiles, time);
      drawActors(ctx, s, avatar);
      previousPose = pose;
      const tile = position.x + "," + position.y;
      if (canvas!.dataset.tile !== tile) canvas!.dataset.tile = tile;
      if (canvas!.dataset.pose !== (pose || "standing"))
        canvas!.dataset.pose = pose || "standing";
    }
    frame = requestAnimationFrame(tick);
    stop = () => {
      cancelAnimationFrame(frame);
      events.abort();
    };
  };
}
