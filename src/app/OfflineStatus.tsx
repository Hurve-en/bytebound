import { store } from "../storage/progress";
import { useRegisterSW } from "virtual:pwa-register/react";
import styles from "./OfflineStatus.module.css";
export function OfflineStatus() {
  const {
    offlineReady: [ready, dismiss],
    needRefresh: [update],
    updateServiceWorker,
  } = useRegisterSW();
  async function refresh() {
    if (document.querySelector<HTMLTextAreaElement>("#editor")?.readOnly)
      return;
    if (await store.flushed()) await updateServiceWorker(true);
    else alert("Export your progress before reloading.");
  }
  if (!ready && !update) return null;
  return (
    <div className={styles.info} role="status">
      {update ? "New version available" : "Offline practice ready"}
      <button onClick={() => (update ? void refresh() : dismiss(false))}>
        {update ? "Update and reload" : "OK"}
      </button>
    </div>
  );
}
