export function createEditor({
  eligible,
  element,
  getReview,
  state,
  track,
  mode,
  $,
  editor,
  getIndex,
  current,
  qAt,
  base,
}) {
  function paint(target, source) {
    target.replaceChildren();
    const pattern =
      /(#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:def|if|else|elif|for|while|in|return|class|import|from|try|except|raise|finally|True|False|None|and|or|not|lambda|break|continue|pass|as|print|assert|with|is|yield|async|await|len|range|int|str|float|list|dict|set|tuple|bool)\b|\b\d+(?:\.\d+)?\b)/g;
    const parts = source.split(pattern);
    parts.forEach((part, i) => {
      if (i % 2 === 0) target.append(document.createTextNode(part));
      else
        element("span", part, target).className =
          part[0] === "#"
            ? "comment"
            : /^["']/.test(part)
              ? "string"
              : /^\d/.test(part)
                ? "num"
                : "key";
    });
  }
  const answerHidden = () =>
    getReview() ? getReview().hidden : state.hidden[track()];
  function reference() {
    const predict = mode() === "predict";
    $("reference").hidden = $("output").hidden = predict;
    $("guideLabel").textContent = predict
      ? "Read this code"
      : "Reference answer";
    $("editorLabel").textContent = predict ? "Your prediction" : "Your code";
    editor.placeholder = predict
      ? "Type the printed output…"
      : "Type your Python here…";
    editor.setAttribute(
      "aria-label",
      predict ? "Your predicted output" : "Your Python code",
    );
    $("runText").textContent = predict ? "Check output" : "Run & check";
    const hide = answerHidden();
    $("guide").hidden = hide;
    $("workspace").classList.toggle("solo", hide);
    const bonus = !predict && eligible(getIndex(), mode());
    const i = getIndex();
    const due = mode() === "review" && state.records[i]?.due;
    const guided = !hide || state.used[i];
    const coins =
      mode() === "boss" || predict
        ? 0
        : bonus
          ? guided
            ? 5
            : 10
          : due && due <= Date.now() && !guided
            ? 2
            : 0;
    $("coinPreview").hidden = !coins;
    $("coinPreview").textContent =
      (bonus ? (guided ? "Guided" : "First clear") : "Due review") +
      " · +" +
      coins +
      " coins";
    $("secret").hidden = !hide || !bonus;
    $("reference").textContent = hide ? "Show answer" : "Hide answer";
    if (!hide && bonus) element("b", "+10 XP", $("reference"));
    $("reference").title = hide
      ? "Show the solution for this question only. This attempt will count as guided."
      : bonus
        ? "Hide the answer for 10 extra XP on your first clear"
        : "Hide the answer to practice from memory";
    $("reference").setAttribute("aria-expanded", String(!hide));
    if (hide) {
      document.querySelector(".editor .tab .row").prepend($("reference"));
      document
        .querySelector(".editor")
        .insertBefore($("output"), $("inputBox").nextSibling);
    } else {
      $("guide").querySelector(".tab").append($("reference"));
      $("guide").append($("output"));
      if (!predict) state.used[getIndex()] = true;
    }
  }
  const numberLines = (s) =>
    s
      .split("\n")
      .map((_, i) => i + 1)
      .join("\n");
  function sync() {
    $("paint").scrollTop = editor.scrollTop;
    $("paint").scrollLeft = editor.scrollLeft;
    document.querySelector(".gutter").scrollTop = editor.scrollTop;
  }
  function lines() {
    const n = Math.max(
      innerWidth <= 850 ? 4 : 7,
      answerHidden() ? 0 : current().answer.split("\n").length + 1,
      editor.value.split("\n").length + 1,
    );
    const h = Math.min(n, 17) * parseFloat(getComputedStyle(editor).lineHeight);
    const gutter = document.querySelector(".gutter");
    gutter.textContent = numberLines(editor.value);
    gutter.style.height = $("typing").style.minHeight = h + "px";
    paint($("paint"), editor.value + "\u200b");
    sync();
  }
  function shortcuts() {
    $("keys").textContent = state.enter
      ? "Enter to check"
      : "⌘ / Ctrl + Enter to check";
    element(
      "span",
      state.enter ? "Shift + Enter adds a line" : "Enter for a new line",
      $("keys"),
    );
  }
  function last() {
    const i = state.last[track()];
    $("repeatLast").hidden = false;
    $("last").hidden = i === null;
    if (i === null) return;
    const q = qAt(i, state.answers[i]?.alt);
    $("lastTitle").textContent =
      "✓ Last answer · " + ((i % 10) + 1) + " · " + q.title;
    $("why").textContent = q.why;
    $("variation").hidden = !base(i).variation;
    $("variation").textContent = state.answers[i]?.alt
      ? "Try original"
      : "Try variation";
  }
  function focusCode() {
    editor.focus({ preventScroll: true });
    const task = $("task").getBoundingClientRect(),
      box = $("inputBox").getBoundingClientRect(),
      limit = window.visualViewport?.height || innerHeight;
    if (task.top < 0 || box.bottom > limit - 12) {
      if (box.bottom - task.top < limit - 16)
        $("task").scrollIntoView({ block: "start" });
      else $("inputBox").scrollIntoView({ block: "center" });
    }
  }

  return {
    sync,
    paint,
    shortcuts,
    focusCode,
    numberLines,
    reference,
    lines,
    last,
    answerHidden,
  };
}
