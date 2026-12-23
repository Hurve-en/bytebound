import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Home } from "./Home";
import { createSession, type Visit } from "./session";

export function openHouse(options: Visit) {
  const dialog = document.createElement("dialog");
  dialog.id = "cottage";
  dialog.setAttribute("aria-labelledby", "homeTitle");
  document.body.append(dialog);
  const game = createSession({ ...options, exit: () => dialog.close() });
  const root = createRoot(dialog);
  flushSync(() => root.render(<Home game={game} />));
  dialog.addEventListener(
    "close",
    () => {
      game.dispose();
      root.unmount();
      dialog.remove();
      options.exit();
    },
    { once: true },
  );
  dialog.addEventListener("cancel", (event) => {
    if (game.snapshot().shopping) {
      event.preventDefault();
      game.closeShop();
    }
  });
  dialog.showModal();
  dialog.querySelector("canvas")?.focus({ preventScroll: true });
}
