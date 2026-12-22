import {
  approach,
  nearest,
  objects,
  pathTo,
  walkable,
  type Place,
  type Point,
} from "./grid";
import type { House } from "./scene";
import { createAmbience } from "./ambience";
import { connectWorld } from "./world";

export interface Visit {
  house: House;
  mascot: string;
  motion: boolean;
  muted: boolean;
  avatar: (canvas: HTMLCanvasElement, frame: number) => void;
  exit: () => void;
  save: (house: House) => Promise<boolean>;
}
export function createSession(opts: Visit) {
  let house = { ...opts.house };
  let place: Place = "inside";
  let point: Point = { x: 3, y: 3 };
  let pose = "";
  let message = "Welcome home. Tap a spot to walk or an object to use it.";
  let ambience = false;
  let route: Point[] = [];
  let selected = "";
  const audio = createAmbience();
  const listeners = new Set<() => void>();
  const items = () =>
    objects(place).map((item) => {
      const verbs: Record<string, string> = {
        lamp: house.light ? "Switch off" : "Switch on",
        porch: house.porch ? "Switch off" : "Switch on",
        byte: house.asleep ? "Wake up" : "Tuck in",
        plant: house.watered ? "Inspect" : "Water",
        chair: "Sit down",
        bed: "Rest",
        desk: "Resume coding",
        door: place === "inside" ? "Go outside" : "Go inside",
      };
      return {
        ...item,
        name: item.id === "byte" ? opts.mascot : item.name,
        verb: verbs[item.id] ?? item.verb,
      };
    });
  function focus() {
    const id = pose || selected || nearest(place, point)?.id;
    return id ? items().find((o) => o.id === id) : undefined;
  }
  function read() {
    const item = focus();
    return {
      place,
      palette: house.palette,
      ambience,
      message,
      items: items(),
      mascot: opts.mascot,
      action: pose ? "Stand up" : (item?.verb ?? ""),
      target: item?.name ?? "",
    };
  }
  let snapshot = read();
  function update(note: string) {
    message = note;
    snapshot = read();
    listeners.forEach((fn) => fn());
  }
  let revision = 0;
  function edit(change: Partial<House>, note: string) {
    if (
      (Object.keys(change) as (keyof House)[]).every(
        (key) => house[key] === change[key],
      )
    )
      return update(note);
    house = { ...house, ...change };
    const ticket = ++revision;
    update(note);
    void opts.save(house).then((ok) => {
      if (!ok && ticket === revision)
        update("Changes are temporary. Check your save before reloading.");
    });
  }
  function cancel() {
    pose = selected = "";
    route = [];
  }
  function travel() {
    cancel();
    place = place === "inside" ? "outside" : "inside";
    point = { x: 3, y: place === "inside" ? 4 : 2 };
    audio.change(place === "outside");
    update(
      place === "inside"
        ? "Back home."
        : "The path leads to flowers and a little pond.",
    );
  }
  function use(id: string) {
    const standing = !!pose;
    cancel();
    if (standing) return update("Back on your feet.");
    switch (id) {
      case "door":
        return travel();
      case "desk":
        return opts.exit();
      case "chair":
        pose = id;
        return update("Take a seat. Your work can wait.");
      case "bed":
        pose = id;
        return update("A moment to rest.");
      case "lamp":
        return edit(
          { light: !house.light },
          house.light ? "Lamp off." : "The room glows again.",
        );
      case "porch":
        return edit(
          { porch: !house.porch },
          house.porch ? "Porch light off." : "The path lights up.",
        );
      case "plant":
        return edit(
          { watered: true },
          house.watered
            ? "The soil is still damp."
            : "Watered! A little greener already.",
        );
      case "byte":
        return edit(
          { asleep: !house.asleep },
          opts.mascot + (house.asleep ? " is awake!" : " is charging. Zzz…"),
        );
      case "shelf":
        return update("A bookmark reads “Small steps count, too.”");
      case "flowers":
        return update("Wildflowers sway in the evening breeze.");
      case "pond":
        return update("A ripple crosses the pond.");
    }
  }
  function visit(id: string) {
    const item = items().find((o) => o.id === id);
    if (!item) return;
    if (pose === id) return use(id);
    cancel();
    route = approach(place, point, id);
    selected = id;
    if (!route.length) return arrive();
    update("Walking to " + item.name + "…");
  }
  function arrive() {
    if (route.length || !selected) return;
    const item = focus();
    if (
      item?.tiles.some(
        (t) => Math.abs(t.x - point.x) + Math.abs(t.y - point.y) <= 1,
      )
    )
      use(item.id);
    else {
      cancel();
      update("Choose an open spot nearby.");
    }
  }
  function walk(target: Point) {
    const item = items().find((o) =>
      o.tiles.some((t) => t.x === target.x && t.y === target.y),
    );
    if (item) return visit(item.id);
    cancel();
    route = pathTo(place, point, target);
    update(route.length ? "" : "Tap an open floor tile or choose an object.");
  }
  function step(direction?: Point) {
    const interrupted = pose || selected || message;
    if (direction) {
      cancel();
      const next = { x: point.x + direction.x, y: point.y + direction.y };
      if (walkable(place, next)) route = [next];
    }
    const next = route.shift();
    if (next) point = next;
    if (next || (direction && interrupted)) update("");
    return point;
  }
  function interact() {
    const item = focus();
    if (!item)
      return update("Move beside an object or choose one from the list.");
    if (selected) return;
    use(item.id);
  }
  const attach = connectWorld({
    opts,
    walk,
    step,
    arrive,
    interact,
    visibility: audio.visibility,
    read: () => ({
      point,
      place,
      pose,
      house,
      focus:
        pose || selected
          ? objects(place).find((item) => item.id === (pose || selected))
          : nearest(place, point),
      queued: route.length > 0,
    }),
  });
  return {
    attach,
    visit,
    travel,
    interact,
    exit: opts.exit,
    setPalette: (palette: number) => edit({ palette }, "Colors updated."),
    sound() {
      if (opts.muted) return update("Enable Master sound in Settings first.");
      if (ambience) {
        audio.stop();
        ambience = false;
      } else {
        ambience = audio.start();
        audio.change(place === "outside");
      }
      update(ambience ? "Soft rain on." : "Ambience off.");
    },
    snapshot: () => snapshot,
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    dispose() {
      audio.stop();
      attach(null);
    },
  };
}
export type HomeGame = ReturnType<typeof createSession>;
