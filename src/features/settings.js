export function createSettings({
  openDialog,
  prefs,
  body,
  mountAccount,
  backup,
  replaceSave,
  validate,
  state,
  typingFx,
  $,
  hud,
  persist,
  syncMusic,
  showStreak,
  stats,
  tap,
  playSound,
  shortcuts,
}) {
  function settings() {
    openDialog("Settings & progress");
    const template = document.createElement("template");
    template.innerHTML = prefs;
    body.append(template.content);
    mountAccount(body, { read: backup, apply: replaceSave, validate });
    const g = state.game;
    typingFx.settings();
    $("dark").checked = g.dark;
    $("dark").onchange = (e) => {
      g.dark = e.target.checked;
      hud();
      persist();
    };
    $("music").value = g.music;
    $("music").onchange = (e) => {
      g.music = e.target.value;
      syncMusic();
      hud();
      persist();
    };
    $("enableMusic").hidden = state.sound || g.music === "off";
    $("enableMusic").onclick = () => {
      state.sound = $("sound").checked = true;
      syncMusic();
      hud();
      persist();
    };
    $("musicVolume").value = Math.round(g.musicVolume * 100);
    $("musicValue").textContent = $("musicVolume").value + "%";
    $("musicVolume").oninput = (e) => {
      g.musicVolume = e.target.value / 100;
      $("musicValue").textContent = e.target.value + "%";
      syncMusic();
      persist();
    };
    $("mascot").value = g.mascot;
    $("mascot").oninput = (e) => {
      g.mascot = e.target.value.trim().slice(0, 20) || "Byte";
      hud();
      persist();
    };
    $("mascot").onblur = (e) => (e.target.value = g.mascot);
    $("resetMascot").onclick = () => {
      g.mascot = $("mascot").value = "Byte";
      hud();
      persist();
    };
    $("streakPreview").onclick = () =>
      showStreak(Math.max(1, stats().streak), true);
    $("typingSound").checked = state.game.taps;
    $("typingSound").onchange = (e) => {
      state.game.taps = e.target.checked;
      persist();
    };
    $("typingVolume").value = Math.round(state.game.tapLevel * 100);
    $("typingValue").textContent = $("typingVolume").value + "%";
    $("typingVolume").oninput = (e) => {
      state.game.tapLevel = e.target.value / 100;
      $("typingValue").textContent = e.target.value + "%";
      persist();
    };
    $("tryTap").onclick = () => {
      tap("key", true);
      setTimeout(() => tap("space", true), 125);
      setTimeout(() => tap("key", true), 250);
    };
    $("scenery").checked = state.game.scenery;
    $("scenery").onchange = (e) => {
      state.game.scenery = e.target.checked;
      hud();
      persist();
    };
    $("byteSwitch").checked = state.game.byte;
    $("byteSwitch").onchange = (e) => {
      state.game.byte = e.target.checked;
      hud();
      persist();
    };
    $("volume").value = Math.round(state.game.volume * 100);
    $("volLabel").textContent = $("volume").value + "%";
    $("volume").oninput = (e) => {
      state.game.volume = e.target.value / 100;
      $("volLabel").textContent = e.target.value + "%";
      persist();
    };
    for (const [id, name] of Object.entries({
      correct: "Correct answer",
      hidden: "Hidden answer bonus",
      three: "3 in a row",
      five: "5 in a row",
      ten: "10 in a row",
      recovery: "Recovery",
      error: "Try again",
      level: "Level up",
      promotion: "Rank up",
      topic: "Topic complete",
      badge: "Badge earned",
      goal: "Quest complete",
    }))
      $("motif").add(new Option(name, id));
    $("preview").onclick = () => playSound($("motif").value, true);
    for (const key of ["enter", "sound"]) {
      $(key).checked = state[key];
      $(key).onchange = (e) => {
        state[key] = e.target.checked;
        if (key === "sound") syncMusic();
        hud();
        if (key === "sound" && state.sound) playSound("correct", true);
        shortcuts();
        persist();
      };
    }
    $("export").onclick = () => {
      const link = document.createElement("a");
      link.download = "code-practice-progress.json";
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(backup())], { type: "application/json" }),
      );
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    };
    $("import").onclick = () => $("importFile").click();
    $("importFile").onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const accept = $("accept"),
        msg = $("importMsg");
      accept.hidden = true;
      try {
        if (file.size > 64000000) throw Error();
        const data = validate(JSON.parse(await file.text()));
        msg.textContent =
          "Backup contains " +
          Object.keys(data.done).length +
          " completed exercises and " +
          Object.keys(data.drafts).length +
          " saved drafts. Importing replaces your local progress.";
        accept.hidden = false;
        accept.onclick = () =>
          replaceSave(data).catch(
            () =>
              (msg.textContent =
                "Unable to preserve your current save. Import cancelled."),
          );
      } catch {
        msg.textContent =
          "This file is not a valid Bytebound backup. Your progress is unchanged.";
      }
      e.target.value = "";
    };
  }

  return { settings };
}
