import Dexie, { type Table } from "dexie";

type Save = Record<string, unknown>;
export type Attempt = {
  exercise: string;
  version: number;
  variant: string;
  passed: boolean;
};
type EventRow = Attempt & { id: string; owner: string; occurred_at: string };
interface Checkpoint {
  value: Save;
  updated: number;
  revision: number;
}
export class ProgressStore {
  player?: string;
  onQueued: () => void = () => {};
  private attempts: Table<EventRow, string>;
  batch(owner: string) {
    return this.attempts.where("owner").equals(owner).limit(100).toArray();
  }
  sent(ids: string[]) {
    return this.attempts.bulkDelete(ids);
  }
  private db: Dexie;
  private saves: Table<Checkpoint, string>;
  private revision = 0;
  private queue = Promise.resolve();
  private pending = 0;
  private failed = false;
  async flushed() {
    await this.queue;
    return !this.failed;
  }
  private fallback = false;
  private key = "code-practice-v3";

  constructor(name = "bytebound") {
    this.db = new Dexie(name);
    this.db.version(1).stores({ saves: "" });
    this.db.version(2).stores({ attempts: "id,owner" });
    this.attempts = this.db.table("attempts");
    this.saves = this.db.table("saves");
  }
  async load() {
    try {
      const snapshot = await this.saves.get("current");
      if (snapshot) {
        this.revision = snapshot.revision;
        return snapshot.value;
      }
    } catch {
      this.fallback = true;
    }
    const raw =
      localStorage.getItem(this.key) ??
      localStorage.getItem("code-practice-v2") ??
      localStorage.getItem("python-practice-v1");
    return raw ? JSON.parse(raw) : null;
  }
  private async assertCurrent() {
    const saved = await this.saves.get("current");
    if ((saved?.revision ?? 0) !== this.revision)
      throw Error("Another tab has newer progress");
  }
  // Take an immutable snapshot immediately. Reject stale saves from a second tab.
  save(data: Save, notify: (text: string) => void, attempt?: Attempt) {
    const event =
      attempt && this.player
        ? {
            ...attempt,
            id: crypto.randomUUID(),
            owner: this.player,
            occurred_at: new Date().toISOString(),
          }
        : null;
    const value = structuredClone(data);
    const ticket = ++this.pending;
    this.queue = this.queue
      .then(async () => {
        if (this.fallback) {
          localStorage.setItem(this.key, JSON.stringify(value));
          return;
        }
        const revision = await this.db.transaction(
          "rw",
          this.saves,
          this.attempts,
          async () => {
            await this.assertCurrent();
            const revision = this.revision + 1;
            await this.saves.put(
              { revision, updated: Date.now(), value },
              "current",
            );
            if (event) await this.attempts.add(event);
            return revision;
          },
        );
        this.revision = revision;
        if (event) this.onQueued();
      })
      .then(() => {
        this.failed = false;
        if (this.pending === ticket) notify("Saved in this browser");
      })
      .catch(() => {
        this.failed = true;
        notify(
          "Storage conflict or unavailable. Export your progress before reloading.",
        );
      });
    return this.queue;
  }
  // Commit the recovery copy and replacement together, before switching the UI.
  replace(before: Save, next: Save) {
    const previous = structuredClone(before);
    const value = structuredClone(next);
    const operation = this.queue.then(async () => {
      if (this.fallback) {
        const key = "bytebound-previous";
        const old = localStorage.getItem(key);
        localStorage.setItem(key, JSON.stringify(previous));
        try {
          localStorage.setItem(this.key, JSON.stringify(value));
        } catch (error) {
          if (old === null) localStorage.removeItem(key);
          else localStorage.setItem(key, old);
          throw error;
        }
      } else {
        this.revision = await this.db.transaction(
          "rw",
          this.saves,
          async () => {
            await this.assertCurrent();
            const revision = this.revision + 1;
            const updated = Date.now();
            await this.saves.put(
              { revision: this.revision, value: previous, updated },
              "previous",
            );
            await this.saves.put({ revision, value, updated }, "current");
            return revision;
          },
        );
      }
      this.failed = false;
    });
    // Give the caller the rejection, while allowing later saves to run.
    this.queue = operation.catch(() => {});
    return operation;
  }
  async previous() {
    if (this.fallback)
      return JSON.parse(localStorage.getItem("bytebound-previous") || "null");
    return (await this.saves.get("previous"))?.value;
  }
  close() {
    this.db.close();
  }
}
export const store = new ProgressStore();
