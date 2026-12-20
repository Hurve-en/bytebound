export function createCelebrations({
  $,
  state,
  modal,
  run,
  mood,
  celebrateRank,
  element,
}) {
  function paintFlame(el, n) {
    const tier = Math.floor(n / 5);
    const hue =
      [22, 352, 204, 270, 158, 44][tier] ?? ((tier - 6) * 137 + 318) % 360;
    el.style.setProperty("--fire", "hsl(" + hue + " 99% 55%)");
    el.style.setProperty("--heat", "hsl(" + (hue + 18) + " 100% 76%)");
    el.style.setProperty("--rim", "hsl(" + hue + " 79% 27%)");
    el.style.setProperty("--aura", "hsl(" + hue + " 98% 60% / .55)");
    el.style.setProperty("--tempo", Math.max(210, 410 - 30 * tier) + "ms");
  }
  let streakTimer;
  function hideStreak() {
    clearTimeout(streakTimer);
    $("celebration").hidden = true;
  }
  function showStreak(n, preview = false, chain = 0) {
    hideStreak();
    const el = $("celebration"),
      g = state.game;
    (preview ? modal : document.body).append(el);
    el.classList.remove("promotion");
    el.classList.toggle("solo", !g.byte);
    el.classList.toggle("static", !g.scenery);
    $("streakDays").textContent = n + (n === 1 ? " day" : " days");
    $("streakCheer").textContent = g.byte
      ? g.mascot + " is cheering for you!"
      : "You earned today’s flame!";
    $("streakKicker").textContent = preview ? "STREAK PREVIEW" : "DAILY STREAK";
    paintFlame(el, chain);
    el.classList.toggle("chain", !!chain);
    if (chain) {
      $("streakKicker").textContent = n
        ? "DAILY STREAK · " + n + (n === 1 ? " DAY" : " DAYS")
        : "COMBO STREAK";
      $("streakDays").textContent = chain + " in a row";
      $("streakCheer").textContent = g.byte
        ? g.mascot + " caught the flame!"
        : "Next milestone at " + (chain + 5);
    }
    el.setAttribute(
      "aria-label",
      $("streakKicker").textContent + " " + $("streakDays").textContent,
    );
    el.hidden = false;
    el.classList.remove("lit");
    void el.offsetWidth;
    el.classList.add("lit");
    streakTimer = setTimeout(() => {
      el.classList.remove("lit");
      streakTimer = setTimeout(hideStreak, 175);
    }, 2450);
  }
  modal.addEventListener("close", () => {
    hideStreak();
    document.body.append($("celebration"));
  });
  $("streakSkip").onclick = hideStreak;
  $("streakSkip").onmousedown = (e) => e.preventDefault();
  for (const type of ["keydown", "input", "pointerdown"]) {
    document.addEventListener(
      type,
      (e) => {
        if ($("celebration").hidden || e.target === $("streakSkip")) return;
        if (e.key === "Escape") e.preventDefault();
        hideStreak();
      },
      true,
    );
  }
  function celebrate(result) {
    const checkpoint = result.combo > 0 && result.combo % 5 === 0;
    if (checkpoint)
      showStreak(result.newDay ? result.streak : 0, false, result.combo);
    else if (result.newDay) showStreak(result.streak);
    const { kind, xp, combo, message, badges, levelUp } = result,
      big =
        checkpoint ||
        levelUp ||
        badges.length ||
        ["three", "five", "ten", "topic", "goal"].includes(kind);
    const card = document.querySelector(".editor");
    card.classList.add("correct");
    run.classList.add("win");
    $("runText").textContent = "Correct!";
    run.querySelector("path").setAttribute("d", "M4 12l5 5L20 6");
    mood(big ? "party" : "pass");
    const praise = [
      ...message.split(" · ").filter((x) => !badges.includes(x)),
      ...badges.map((x) => "Badge earned · " + x),
    ]
      .filter(Boolean)
      .join(" · ");
    $("flash").textContent =
      (xp ? "+" + xp + " XP" : "Practice · No repeat XP") +
      (result.bonus
        ? " (includes +" + result.bonus + " hidden answer bonus)"
        : "") +
      " · " +
      (praise || "Correct!") +
      (combo > 1 ? " · " + combo + " in a row" : "");
    if (result.unlock) {
      $("streakCheer").textContent = result.unlock + " outfit unlocked!";
      $("flash").textContent += " · " + result.unlock + " outfit unlocked!";
    }
    if (result.rankUp) celebrateRank(result, checkpoint);
    $("xpFloat")?.remove();
    const popup = element("span", xp ? "+" + xp + " XP" : "Practice", card);
    popup.id = "xpFloat";
    for (let i = 0; i < (big ? 18 : 8); i++) {
      const f = element("i", "", card);
      f.className = "flare";
      f.style.setProperty(
        "--x",
        Math.round((big ? 78 : 52) * Math.cos((i * Math.PI) / (big ? 9 : 4))) +
          "px",
      );
      f.style.setProperty(
        "--y",
        Math.round(
          (big ? 56 : 44) * Math.sin((i * Math.PI) / (big ? 9 : 4)) - 15,
        ) + "px",
      );
      setTimeout(() => f.remove(), 680);
    }
    setTimeout(() => {
      card.classList.remove("correct");
      popup.remove();
    }, 880);
  }

  return { showStreak, paintFlame, celebrate };
}
