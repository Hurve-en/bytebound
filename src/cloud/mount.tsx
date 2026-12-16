import { createRoot } from "react-dom/client";
const enabled =
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (enabled)
  void import("./client").catch(() => console.warn("Cloud unavailable"));
import { store } from "../storage/progress";
export type Save = Record<string, unknown>;
export type Controls = {
  read: () => Save;
  apply: (v: Save) => Promise<void>;
  validate: (v: unknown) => Save;
};
export function mountAccount(body: HTMLElement, actions: Controls) {
  if (enabled) {
    const host = document.createElement("div");
    body.append(host);
    const root = createRoot(host);
    body
      .closest("dialog")
      ?.addEventListener("close", () => root.unmount(), { once: true });
    import("./Account")
      .then(({ Account }) => {
        if (host.isConnected && host.closest("dialog")?.open)
          root.render(<Account {...actions} />);
      })
      .catch(() => (host.textContent = "Cloud unavailable"));
  }
  const recovery = document.createElement("button");
  recovery.textContent = "Download pre-import backup";
  store
    .previous()
    .then((data) => {
      if (!data) return;
      recovery.onclick = () => {
        const a = document.createElement("a");
        a.download = "bytebound-previous.json";
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify(data)], { type: "application/json" }),
        );
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      };
      if (body.querySelector("#importFile")) body.append(recovery);
    })
    .catch(() => {});
}
