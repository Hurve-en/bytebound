import type { Wallet } from "../wallet/model";
import type { Placement, Product } from "./catalog";
import { order } from "./orders";
import {
  approach,
  nearest,
  furnishings,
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
  level: number;
  wallet: Wallet;
  pay: (house: House, wallet: Wallet) => Promise<boolean>;
  mascot: string;
  motion: boolean;
  muted: boolean;
  avatar: (canvas: HTMLCanvasElement, frame: number) => void;
  exit: () => void;
  save: (house: House) => Promise<boolean>;
}
export function createSession(opts: Visit) {
  let house = { ...opts.house };
  let wallet = opts.wallet,
    shopping = false,
    busy = false;
  const undoStack: Placement[][] = [];
  const expanded = () => wallet.purchases?.includes("nook") ?? false;
  const furniture = () => furnishings(place, house.layout ?? [], expanded());
  let place: Place = "inside";
  let point: Point = { x: 3, y: 3 };
  let pose = "";
  let message = "Welcome home. Tap a spot to walk or an object to use it.";
  let ambience = false;
  let route: Point[] = [];
  let selected = "";
  let entries = furniture();
  if (!walkable(place, point, entries)) point = { x: 3, y: 5 };
  const audio = createAmbience();
  const listeners = new Set<() => void>();
  const items = () =>
    entries.map((item) => {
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
    const id = pose || selected || nearest(place, point, entries)?.id;
    return id ? items().find((o) => o.id === id) : undefined;
  }
  function read() {
    const item = focus();
    return {
      place,
      shopping,
      house,
      busy,
      coins: wallet.coins,
      level: opts.level,
      owned: wallet.purchases ?? [],
      canUndo: undoStack.length > 0,
      expanded: expanded(),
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
    if (change.layout) entries = furniture();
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
  async function apply(next: House, funds: Wallet, note: string, undo = false) {
    if (!shopping || busy) return false;
    busy = true;
    update("Saving…");
    let saved = false;
    try {
      saved = await opts.pay(next, funds);
    } catch {}
    busy = false;
    if (!saved) {
      update(
        "Could not save. Your balance is unchanged. Check for another tab and retry.",
      );
      return false;
    }
    if (undo) undoStack.pop();
    else if (
      JSON.stringify(house.layout ?? []) !== JSON.stringify(next.layout ?? [])
    ) {
      undoStack.push(house.layout ?? []);
      if (undoStack.length > 20) undoStack.shift();
    }
    house = next;
    wallet = funds;
    entries = furniture();
    if (!walkable(place, point, entries))
      point = place === "nook" ? { x: 1, y: 3 } : { x: 3, y: 5 };
    update(note);
    return true;
  }
  function travel(to: Place = place === "inside" ? "outside" : "inside") {
    if (to === "nook" && !expanded()) return;
    cancel();
    const previous = place;
    place = to;
    entries = furniture();
    point =
      place === "nook"
        ? { x: 1, y: 3 }
        : place === "outside"
          ? { x: 3, y: 2 }
          : previous === "nook"
            ? { x: 0, y: 3 }
            : { x: 3, y: 5 };
    if (
      place === "inside" &&
      previous !== "nook" &&
      walkable(place, { x: 3, y: 4 }, entries)
    )
      point = { x: 3, y: 4 };
    audio.change(place === "outside");
    update(
      place === "inside"
        ? "Back home."
        : place === "nook"
          ? "Welcome to your reading nook."
          : "The path leads to flowers and a little pond.",
    );
  }
  function use(id: string) {
    const standing = !!pose;
    cancel();
    if (standing) return update("Back on your feet.");
    switch (id) {
      case "nook":
        return travel("nook");
      case "return":
        return travel("inside");
      case "bench":
        pose = id;
        return update("Enjoy a quiet reading break.");
      case "firefly":
      case "aquarium":
      case "fern": {
        const piece = house.layout?.find((p) => p.id === id);
        if (!piece) return;
        if (id === "fern" && piece.active)
          return update("Your fern is in bloom.");
        const active = !piece.active;
        return edit(
          {
            layout: house.layout?.map((p) =>
              p === piece ? { ...p, active } : p,
            ),
          },
          id === "fern"
            ? "Your fern blooms!"
            : active
              ? "Light on."
              : "Light off.",
        );
      }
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
    route = approach(place, point, id, entries);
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
    route = pathTo(place, point, target, entries);
    update(route.length ? "" : "Tap an open floor tile or choose an object.");
  }
  function step(direction?: Point) {
    const interrupted = pose || selected || message;
    if (direction) {
      cancel();
      const next = { x: point.x + direction.x, y: point.y + direction.y };
      if (walkable(place, next, entries)) route = [next];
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
          ? entries.find((item) => item.id === (pose || selected))
          : nearest(place, point, entries),
      expanded: expanded(),
      queued: route.length > 0,
    }),
  });
  return {
    openShop() {
      cancel();
      shopping = true;
      update("");
    },
    closeShop() {
      if (busy) return;
      shopping = false;
      update("Welcome back.");
    },
    async commit(id: Product, p?: Placement) {
      const result = order(wallet, opts.level, house, id, p);
      if (!result || busy || !shopping) return false;
      return apply(result.house, result.wallet, result.message);
    },
    async undo() {
      const layout = undoStack.at(-1)?.map((piece) => ({
        ...piece,
        active:
          house.layout?.find((current) => current.id === piece.id)?.active ??
          piece.active,
      }));
      return layout
        ? apply(
            { ...house, layout },
            wallet,
            "Layout restored. Purchases stay in your inventory.",
            true,
          )
        : false;
    },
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
