export function createNotes({
  openDialog,
  element,
  paint,
  state,
  qAt,
  topics,
  group,
  record,
  modal,
  repeat,
  base,
  golden,
  go,
}) {
  function specialNotes({ q, code, id }) {
    openDialog(q.title);
    element("p", q.why);
    element("h3", id === "boss" ? "Your solution" : "Your prediction");
    paint(element("pre", ""), code);
    element("h3", "Reference");
    paint(element("pre", ""), q.answer);
    const list = element("ol", "");
    q.answer.split("\n").forEach((line, k) => {
      if (!line.trim()) return;
      const item = element("li", "", list);
      item.value = k + 1;
      element("code", line, item);
      element("p", q.lines?.[k] || q.why, item);
    });
    element("h3", "Output");
    element("pre", q.out);
    element("h3", "Common mistake");
    element("p", q.mistake);
    element("h3", "Where you’ll use this");
    element("p", q.use);
  }
  function notes(i) {
    const answer = state.answers[i],
      q = qAt(i, answer?.alt);
    openDialog("Exercise " + ((i % 10) + 1) + " · " + q.title);
    element("p", topics[group(i)].name).className = "label";
    element("p", q.why);
    const rec = record(i);
    const passes = (n, kind) =>
      n + " " + kind + " " + (n === 1 ? "pass" : "passes");
    element(
      "p",
      passes(rec.guided, "guided") +
        " · " +
        passes(rec.recall, "recall") +
        " · " +
        rec.missed +
        (rec.missed === 1 ? " correction" : " corrections"),
    ).className = "small";
    element("h3", "Task");
    element("p", q.prompt).className = "taskCopy";
    if (answer) {
      element("h3", "Your last passing answer");
      paint(element("pre", ""), answer.code);
    }
    element("h3", "Reference answer");
    paint(element("pre", ""), q.answer);
    element("h3", "How the reference works");
    const list = element("ol", "");
    q.answer.split("\n").forEach((line, k) => {
      if (!line.trim()) return;
      const item = element("li", "", list);
      item.value = k + 1;
      element("code", line, item);
      element("p", q.lines?.[k] || q.why, item);
    });
    element("h3", "Output");
    element("pre", q.out || "(no output)");
    element("h3", "Common mistake and fix");
    element("p", q.mistake);
    element("h3", "Where you’ll use this");
    element("p", q.use);
    const row = element("div", "");
    row.className = "row";
    element("button", "Practice again", row).onclick = () => {
      modal.close();
      repeat(i, answer?.alt);
    };
    if (base(i).variation)
      element(
        "button",
        answer?.alt ? "Try original" : "Try variation",
        row,
      ).onclick = () => {
        modal.close();
        repeat(i, !answer?.alt);
      };
    element("button", "Topic recap", row).onclick = () => recap(group(i));
  }
  function recap(g) {
    openDialog(topics[g].name);
    const list = element("ol", "");
    topics[g].items.forEach((q, k) => {
      const i = g * 10 + k,
        item = element("li", "", list);
      element(
        "button",
        (golden(i) ? "✓ " : "Practice · ") + q.title,
        item,
      ).onclick = () => {
        if (golden(i)) notes(i);
        else {
          modal.close();
          go(i);
        }
      };
      element("p", q.why, item);
    });
  }

  return { specialNotes, recap, notes };
}
