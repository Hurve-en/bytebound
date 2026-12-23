import { openHouse } from "./mount";

export function installHome({
  state,
  drawPlayer,
  level,
  pay,
  busy,
  mode,
  finishSprint,
  save,
  syncMusic,
  explain,
}) {
  let entering = false;
  const buttons = ["enterHome", "welcomeHome"].map((id) =>
    document.getElementById(id),
  );
  const checking = () =>
    busy() || document.querySelector(".lab textarea")?.readOnly;
  async function launch() {
    if (entering || document.querySelector("dialog[open]")) return;
    if (checking()) {
      explain("Please wait", "Finish the current check before opening Home.");
      return;
    }
    if (mode() === "sprint") {
      explain(
        "Finish your Sprint?",
        "Going Home ends this round and restores your regular practice draft. Stay here to keep the timer running.",
        () => {
          if (mode() === "sprint") finishSprint();
          launch();
        },
      );
      return;
    }
    entering = true;
    const editor = document.querySelector(
      document.documentElement.dataset.screen === "game"
        ? "#editor"
        : "#mentor textarea",
    );
    const start = editor?.selectionStart,
      end = editor?.selectionEnd;
    const release = () => {
      entering = false;
      syncMusic();
      if (editor?.isConnected && !editor.readOnly) {
        editor.focus({ preventScroll: true });
        editor.setSelectionRange(start, end);
      }
    };
    if (!(await save()) || checking()) {
      release();
      explain(
        "Home is waiting",
        "Your current progress couldn't be saved. Keep your draft and check for another open tab before retrying.",
      );
      return;
    }
    openHouse({
      house: state.home,
      wallet: state.wallet,
      level: level(),
      pay,
      mascot: state.game.mascot,
      motion:
        state.game.scenery &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches,
      muted: !state.sound,
      avatar: (canvas, frame) => drawPlayer(canvas, state.game.avatar, frame),
      exit: release,
      save: (house) => {
        state.home = house;
        return save();
      },
    });
    syncMusic();
  }
  buttons.forEach((button) => (button.onclick = launch));
}
