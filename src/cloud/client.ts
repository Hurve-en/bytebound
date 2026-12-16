import { createClient } from "@supabase/supabase-js";
import { store } from "../storage/progress";
export const cloud = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
let uploading = false;
async function flush() {
  if (uploading || !navigator.onLine) return;
  uploading = true;
  try {
    while (store.player) {
      const owner = store.player;
      const rows = await store.batch(owner);
      if (!rows.length || store.player !== owner) return;
      const { error } = await cloud.rpc("record_attempts", {
        batch: rows.map(({ owner, ...attempt }) => attempt),
        expected_player: owner,
      });
      if (error) return;
      await store.sent(rows.map((r) => r.id));
    }
  } catch {
    /* Keep pending attempts for the next connection. */
  } finally {
    uploading = false;
  }
}
cloud.auth.onAuthStateChange((_, session) => {
  store.player = session?.user.id;
  setTimeout(flush, 0);
});
store.onQueued = flush;
window.addEventListener("online", flush);
setInterval(flush, 60000);
