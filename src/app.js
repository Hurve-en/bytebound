import { installHome } from "./home/launch";
import { award as credit } from "./wallet/model";
import { mountWallet } from "./wallet/ui";
import { createSettings } from "./features/settings";
import { createCelebrations } from "./effects/celebrate";
import { createProfile } from "./features/profile";
import { createRankUI } from "./features/rank";
import { createNotes } from "./features/notes";
import { createTyping } from "./effects/typing";
import { createEditor } from "./features/editor";
import { createLearning } from "./game/learning";
import { createProgression } from "./game/progression";
import { createAudio } from "./effects/audio";
import { createCodec } from "./storage/codec";
("use strict");
import { topics, bosses } from "./catalog";
import { showQuestion } from "./components/Question";
import { rankForXP, rankRoad } from "./game/ranks";
import { store } from "./storage/progress";
import { runner } from "./runner/client";
import prefs from "./features/preferences.html?raw";
import { practiceNav } from "./labs/practiceNav";
import { courseProgress } from "./labs/challenges";
import { mountMentor } from "./mentor/navigation";
import { mountAccount } from "./cloud/mount";

const $ = (id) => document.getElementById(id);
const editor = $("editor"),
  run = $("run"),
  modal = $("modal"),
  body = $("body");
const tracks = ["Python", "API Engineering"],
  bounds = [0, 160, 280];
const day = 86400000,
  ids = Array.from({ length: 280 }, (_, i) => i);
const group = (i) => Math.floor(i / 10),
  base = (i) => topics[group(i)].items[i % 10],
  label = (i) => "#" + ((i % 10) + 1) + " · " + base(i).title;
const range = (t) => ids.slice(bounds[t], bounds[t + 1]);
function practiceFocus(i) {
  if (busy || !ids.includes(i)) return;
  modal.close();
  document.documentElement.dataset.screen = "game";
  $("mentor").hidden = true;
  delete state.labs.active;
  go(i);
  focusCode();
}

const {
  dateKey,
  outfitGoals,
  outfitNames,
  errorKind,
  errorGuide,
  validate,
  initial,
} = createCodec({ ids, range, base });
const state = initial();
const snapshot = await store.load();
if (snapshot) {
  Object.assign(state, validate(snapshot, { local: true }));
}
const refreshWallet = mountWallet(
  () => state.wallet,
  () => state.game.xp,
);
window.addEventListener("bytebound:restored", () => refreshWallet());
async function saveReward(solve, attempt) {
  const previous = state.wallet;
  const next = structuredClone(previous);
  const receipt = solve && credit(next, { ...solve, day: dateKey() });
  const extra = receipt?.parcel?.xp ?? 0;
  state.wallet = next;
  state.game.xp += extra;
  try {
    persist(attempt ? undefined : true, attempt);
    if (await store.flushed()) {
      refreshWallet(receipt);
      return true;
    }
  } catch {
    $("save").textContent = "Unable to save rewards. Please retry.";
  }
  state.wallet = previous;
  state.game.xp -= extra;
  return false;
}
let index = state.pos[state.track],
  timer,
  worker,
  busy = false,
  ready = false,
  queue = null,
  review = null,
  session = 0,
  catchup = false,
  recapId = null;
const track = () => state.track,
  all = () => range(track()),
  start = () => bounds[track()],
  end = () => bounds[track() + 1] - 1;
const completed = () => all().filter((i) => state.done[i]).length;
const record = (i) =>
  (state.records[i] ??= { due: 0, stage: 0, guided: 0, recall: 0, missed: 0 });
const due = () =>
  all()
    .filter((i) => state.records[i]?.due && state.records[i].due <= Date.now())
    .sort((i, j) => record(i).due - record(j).due);
const qAt = (i, alt) => (alt && base(i).variation) || base(i);
const current = () =>
  mode() === "boss" ? bosses[track()] : qAt(index, state.alt[index]);
const dateStamp = () => new Date().toDateString();
function persist(passed, challenge) {
  const attempt =
    typeof passed === "boolean"
      ? {
          exercise: mode() === "boss" ? "boss-" + track() : base(index).id,
          version: mode() === "boss" ? 1 : topics[group(index)].version,
          variant: mode() + (state.alt[index] ? "-alt" : ""),
          passed,
        }
      : challenge;
  if (
    state.labs.active ||
    Object.keys(state.drafts).length ||
    Object.keys(state.done).length
  )
    $("quickImport")?.remove();
  if (!$("quickImport")) $("save").textContent = "Saving…";
  store.save(
    backup(),
    (message) => {
      if (!$("quickImport") || message.startsWith("Storage"))
        $("save").textContent = message;
    },
    attempt,
  );
}
function element(tag, text, parent = body) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
function openDialog(title) {
  $("modalTitle").textContent = title;
  body.replaceChildren();
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("close").focus();
}
$("close").onclick = () => modal.close();
function golden(i) {
  return state.done[i] === true;
}
function updateStats() {
  hud();
  const { done: count, count: n } = courseProgress(tracks[track()], state);
  $("total").textContent = count + " / " + n + " complete";
  const bar = document.querySelector("progress");
  bar.max = n;
  bar.value = count;
  $("due").textContent = "Review due · " + due().length;
  $("due").dataset.count = due().length;
  $("review").setAttribute("aria-label", $("due").textContent);
  const today = state.today === dateStamp() ? state.passes : 0;
  $("stats").textContent =
    today + " passed today · " + session + " this session";
}
function syncPlanButton() {
  const sprint = mode() === "sprint";
  for (const id of ["brandHome", "byteHome", "myPlan", "courses"]) {
    $(id).disabled = busy || sprint;
    $(id).title = sprint ? "Finish your sprint to navigate" : "";
  }
}
function progress() {
  syncPlanButton();
  updateStats();
  $("reviewBar").hidden = !queue;
  if (queue)
    $("reviewInfo").textContent =
      "Recall practice · " + queue.length + " remaining";
  const n = index % 10;
  $("topics").hidden = !!queue;
  $("exitReview").textContent =
    mode() === "sprint"
      ? "End sprint"
      : mode() === "review"
        ? "End review"
        : "Exit mode";
  if (queue)
    $("reviewInfo").textContent =
      modes[mode()][0] +
      " · " +
      queue.length +
      " remaining · " +
      roundCount +
      " solved";
  if (mode() === "sprint") tickSprint();
  $("conceptTitle").textContent =
    tracks[track()] +
    " · Exercise " +
    String(n + 1).padStart(2, "0") +
    " / 10 · " +
    (state.alt[index]
      ? "Variation"
      : current().starter
        ? "Debug"
        : n < 3
          ? "Guided"
          : n < 6
            ? "Apply"
            : n === 8
              ? "Recall"
              : n === 9
                ? "Challenge"
                : "Practice") +
    (golden(index) ? " · Passed" : "");
  $("clear").hidden = golden(index);
  $("retry").hidden = !golden(index);
  $("notes").hidden = !golden(index);
  $("recap").hidden = recapId === null;
  $("recap").textContent =
    recapId === group(index) ? "Topic recap" : "Previous recap";
  if (queue) {
    $("conceptTitle").textContent =
      modes[mode()][0] +
      " · " +
      (mode() === "boss"
        ? tracks[track()] + " challenge"
        : topics[group(index)].name);
    $("notes").hidden = $("recap").hidden = $("retry").hidden = true;
    $("clear").hidden = false;
  }
  $("clear").textContent = queue && mode() === "debug" ? "Reset code" : "Clear";
  $("practiceLevels").hidden = !!queue;
  practiceNav({
    track: tracks[track()],
    state,
    core: (i) => go(i),
    pick: (id) => launchCourse(tracks[track()], id),
  });
  $("steps").replaceChildren();
  for (let i = group(index) * 10; i < group(index) * 10 + 10; i++) {
    const b = element("button", (i % 10) + 1, $("steps"));
    b.title = label(i) + (golden(i) ? " · Passed" : "");
    b.setAttribute("aria-label", b.title);
    b.classList.toggle("passed", golden(i));
    b.classList.toggle("active", i === index);
    if (i === index) b.setAttribute("aria-current", "step");
    b.onclick = () => go(i);
  }
}
function renderTask(q) {
  showQuestion(q, mode(), Boolean(editor.value.trim()));
}
function show(i, focus = false, recap = null) {
  if (busy || !ids.includes(i)) return;
  typingFx.clear();
  index = i;
  state.track = i < 160 ? 0 : 1;
  state.pos[track()] = i;
  // Opening the guide is a per-question action, never a track preference.
  if (queue) review.hidden = mode() !== "predict";
  else state.hidden[track()] = true;
  $("outputDetail").open = false;
  recapId =
    recap ??
    (topics[group(i)].items.some((_, k) => golden(group(i) * 10 + k))
      ? group(i)
      : null);
  progress();
  const q = current();

  $("again").textContent = "Repeat topic";
  $("again").onclick = () => repeat(group(index) * 10, false);
  $("summary").textContent = "Review notes";
  $("summary").onclick = () => recap(group(index));
  paint($("sample"), q.answer);
  $("sample").scrollLeft = 0;
  $("numbers").textContent = numberLines(q.answer);
  $("expected").textContent = q.out;
  $("expected").scrollTop = 0;
  $("finish").hidden = $("result").hidden = true;
  const previous = state.answers[i];
  const draft = state.drafts[i];
  const solved =
    !queue &&
    golden(i) &&
    draft != null &&
    (draft === previous?.code ||
      draft === q.answer ||
      draft === base(i).answer ||
      draft === base(i).variation?.answer);
  editor.value = solved ? q.starter || "" : (draft ?? q.starter ?? "");
  if (solved) state.used[i] = false;
  editor.scrollTop = editor.scrollLeft = 0;
  renderTask(q);
  $("prev").disabled = i === start();
  $("prev").hidden = !!queue;
  $("next").textContent = queue
    ? queue.length === 1
      ? "Finish round →"
      : "Skip →"
    : i === end()
      ? "Review progress →"
      : "Next exercise →";
  reference();
  lines();
  shortcuts();
  last();
  if (queue || state.last[track()] === i) $("last").hidden = true;
  persist();
  if (focus) focusCode();
}
function saveCode() {
  state.drafts[index] = editor.value;
  lines();
  persist();
}
function restore(keep = false) {
  if (!review) return;
  if (!keep && mode() === "sprint" && roundCount > state.game.bestSprint)
    recordSprint(roundCount);
  const { i, draft, used, alt } = review;
  const keepGuided = !golden(i) && mode() !== "boss" && state.used[i];
  for (const [map, v] of [
    ["drafts", draft],
    ["used", keepGuided || used],
    ["alt", alt],
  ]) {
    if (v === undefined) delete state[map][i];
    else state[map][i] = v;
  }
  state.pos[track()] = review.home;
  review = queue = null;
  if (!keep) {
    practice = "learn";
    clearInterval(roundClock);
    roundClock = null;
  }
}
function go(i) {
  if (busy) return;
  restore();
  catchup = false;
  $("flash").textContent = "";
  show(i);
}
function reset(i, alt = false, blank = false) {
  if (busy) return;
  if (!queue) $("flash").textContent = "";
  state.alt[i] = alt;
  if (golden(i)) state.used[i] = false;
  state.drafts[i] = blank ? "" : (qAt(i, alt).starter ?? "");
  show(i, true);
}
function repeat(i, alt) {
  if (busy) return;
  restore();
  catchup = false;
  reset(i, !!alt, true);
}
function reviewNext() {
  const i = queue[0];
  review = {
    home: review?.home ?? index,
    i,
    draft: state.drafts[i],
    used: state.used[i],
    alt: state.alt[i],
    hidden: mode() !== "predict",
  };
  const alternate =
    mode() === "review"
      ? !state.answers[i]?.alt
      : mode() === "random" && !!state.done[i] && !state.answers[i]?.alt;
  reset(
    i,
    !!alternate,
    ["predict", "recall", "sprint", "random"].includes(mode()),
  );
}
function finish(title, desc) {
  $("finishTitle").textContent = title;
  $("finishText").textContent = desc;
  $("finish").hidden = false;
  $("finish").scrollIntoView({ block: "nearest" });
}
function advance(auto, justCompleted = false) {
  if (busy) return;
  const from = group(index);
  if (queue) {
    const remaining = queue.slice(1),
      home = review.home;
    if (!remaining.length || (mode() === "sprint" && Date.now() >= sprintEnd)) {
      endRound();
      return;
    }
    restore(true);
    queue = remaining;
    index = home;
    reviewNext();
    return;
  }
  if (
    auto &&
    completed() === all().length &&
    (index === end() || catchup || justCompleted)
  ) {
    show(index);
    finish(
      tracks[track()] + " core topics complete",
      "You passed all " +
        all().length +
        " exercises. Choose a topic to repeat or review the explanations.",
    );
    return;
  }
  if (index === end() || (auto && catchup)) {
    const left = all().filter((i) => !golden(i));
    if (!left.length) {
      finish(
        tracks[track()] + " core topics complete",
        "All core exercises passed. Pick a challenge level or revisit a topic.",
      );
      return;
    }
    catchup = true;
    show(left.find((i) => i > index) ?? left[0], auto, from);
  } else show(index + 1, auto, index % 10 === 9 ? from : null);
  if (auto && from !== group(index)) {
    const total = topics[from].items.filter((_, k) =>
      golden(from * 10 + k),
    ).length;
    $("lastTitle").textContent +=
      " · " + topics[from].name + " " + total + "/10";
  }
}
let practice = "learn",
  roundCount = 0,
  sprintEnd = 0,
  roundTotal = 0,
  roundClock = null,
  byteTimer,
  bossAnswer = "",
  lastSpecial = null;
const mode = () => practice;
const modes = {
  learn: [
    "Learn",
    "Try each problem first. Reveal the example only when you need it.",
  ],
  recall: [
    "Recall",
    "Start blank with answers hidden. You can reveal one if needed.",
  ],
  debug: ["Debug", "Find the problem and repair existing code."],
  predict: ["Predict", "Read a program and type its printed output."],
  sprint: ["Sprint", "Practice for two minutes. Aim for a personal best."],
  boss: ["Boss", "Combine several skills in one larger programming challenge."],
  review: ["Review", "Revisit questions due for spaced practice."],
  random: ["Random", "Mix completed topics or revisit previous successes."],
};
const { playSound, syncMusic, tap, soundInit } = createAudio({ state, $ });
const { stats, recordSprint, miss, eligible, award } = createProgression({
  dateKey,
  state,
  rankForXP,
  ids,
  persist,
  playSound,
  topics,
  group,
  outfitGoals,
  outfitNames,
});
const { learningReport, logCheck } = createLearning({
  state,
  errorKind,
  ids,
  errorGuide,
  base,
  topics,
  group,
});
const {
  sync,
  paint,
  shortcuts,
  focusCode,
  numberLines,
  reference,
  lines,
  last,
  answerHidden,
} = createEditor({
  eligible,
  element,
  getReview: () => review,
  state,
  track,
  mode,
  $,
  editor,
  getIndex: () => index,
  current,
  qAt,
  base,
});
const { typingFx } = createTyping({
  state,
  $,
  editor,
  sync,
  modal,
  isBusy: () => busy,
  persist,
});
const { specialNotes, recap, notes } = createNotes({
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
});
const { rankLink, celebrateRank, restoreRank, praiseFor } = createRankUI({
  element,
  addAction,
  $,
  state,
  stats,
  openDialog,
  playerBlock: (...a) => playerBlock(...a),
  profile: (...a) => profile(...a),
  rankRoad,
  meter: (...a) => meter(...a),
  showStreak: (...a) => showStreak(...a),
});
const { playerBlock, profile, meter, drawPlayer } = createProfile({
  element,
  state,
  modal,
  body,
  learningReport,
  rankLink,
  addAction,
  outfitGoals,
  outfitNames,
  range,
  golden,
  tracks,
  practiceFocus,
  group,
  getIndex: () => index,
  topics,
  go,
  persist,
  $,
  stats,
  openDialog,
});
const { showStreak, paintFlame, celebrate } = createCelebrations({
  $,
  state,
  modal,
  run,
  mood,
  celebrateRank,
  element,
});
const { settings } = createSettings({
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
});
function mood(type) {
  clearTimeout(byteTimer);
  $("byte").dataset.mood = type;
  byteTimer = setTimeout(
    () => ($("byte").dataset.mood = ""),
    type === "typing" ? 650 : 1400,
  );
}

function hud() {
  drawPlayer($("miniPlayer"), state.game.avatar, 0, true);
  document.documentElement.classList.toggle("dark", state.game.dark);
  $("byte").setAttribute(
    "aria-label",
    state.game.mascot + ", your coding companion",
  );
  $("prize").title = state.game.mascot;
  $("praise").dataset.name = state.game.mascot;
  if ($("enableMusic"))
    $("enableMusic").hidden = state.sound || state.game.music === "off";
  $("deck").classList.toggle("still", !state.game.scenery);
  if ($("tapHint"))
    $("tapHint").textContent = state.sound
      ? ""
      : "Muted · Turn on master sound to hear typing.";
  const s = stats();
  $("modeName").textContent = modes[mode()][0];
  $("mute").setAttribute("aria-pressed", state.sound);
  $("mute").title = state.sound ? "Mute sounds" : "Enable sounds";
  $("mute").setAttribute("aria-label", $("mute").title);
  $("level").textContent = "Lv " + s.level;
  $("levelFill").style.width =
    Math.min(100, (100 * s.levelXP) / Math.max(1, s.needed)) + "%";
  $("xp").textContent = s.xp.toLocaleString() + " XP";
  $("streak").textContent = s.streak + (s.streak === 1 ? " day" : " days");
  $("questCount").textContent =
    s.quests.filter((q) => q.n >= q.goal).length + "/" + s.quests.length;
  $("quests").title = "Daily quests · " + $("questCount").textContent;
  $("profile").title = s.rank + " · View stats, badges and mastery";
  $("byte").toggleAttribute("hidden", !state.game.byte);
  restoreRank();
  $("combo").hidden = !s.combo;
  $("combo").classList.toggle("burning", state.game.scenery);
  paintFlame($("combo"), s.combo);
  $("comboNum").textContent = s.combo + " in a row";
  $("mult").textContent = "×" + s.multiplier;
  $("combo").title =
    "Best combo " +
    s.best +
    (s.nextCombo > s.combo ? " · Next milestone at " + s.nextCombo : "");
}
function addAction(label, id, fn, parent = body) {
  const b = element("button", label, parent);
  if (id) b.id = id;
  b.onclick = fn;
  return b;
}
function chooseMode() {
  openDialog("Practice modes");
  element(
    "p",
    tracks[track()] + " · Your regular draft stays saved.",
  ).className = "small";
  const list = element("div", "");
  list.className = "options";
  for (const [id, [title, desc]] of Object.entries(modes)) {
    const b = addAction(
      title,
      "mode-" + id,
      () => {
        modal.close();
        launch(id);
      },
      list,
    );
    b.setAttribute("aria-pressed", mode() === id);
    element("span", desc, b);
  }
}
function launch(id) {
  if (busy) return;
  $("flash").textContent = "";
  const ret = review?.home ?? index;
  restore();
  show(ret);
  catchup = false;
  if (id === "learn") return;
  if (id === "review") {
    $("review").click();
    return;
  }
  let list = all(),
    within = list.filter((i) => group(i) === group(index));
  const shuffle = (a) => {
    for (let j = a.length - 1; j > 0; j--) {
      let k = Math.floor(Math.random() * (j + 1));
      [a[j], a[k]] = [a[k], a[j]];
    }
    return a;
  };
  if (id === "boss") list = [index];
  if (id === "debug")
    list = within
      .concat(list.filter((i) => !within.includes(i)))
      .filter((i) => base(i).starter);
  if (id === "random") {
    const completedTopics = list.filter((i) =>
      topics[group(i)].items.every((_, k) => golden(group(i) * 10 + k)),
    );
    const passed = list.filter(golden);
    list = shuffle(
      completedTopics.length
        ? completedTopics
        : passed.length
          ? passed
          : within,
    );
  }
  if (id === "predict" || id === "recall")
    list = within
      .filter((i) => i >= index)
      .concat(within.filter((i) => i < index));
  if (id === "sprint")
    list = shuffle(within).concat(
      shuffle(list.filter((i) => !within.includes(i))),
    );
  beginRound(id, list);
}
function beginRound(id, list) {
  practice = id;
  roundCount = 0;
  roundTotal = list.length;
  queue = list;
  lastSpecial = null;
  bossAnswer = "";
  if (id === "sprint") {
    sprintEnd = Date.now() + 120000;
    roundClock = setInterval(tickSprint, 250);
  }
  reviewNext();
}
function tickSprint() {
  if (mode() !== "sprint") return;
  const secs = Math.max(0, Math.ceil((sprintEnd - Date.now()) / 1000));
  $("reviewInfo").textContent =
    "Sprint · " +
    Math.floor(secs / 60) +
    ":" +
    String(secs % 60).padStart(2, "0") +
    " · " +
    roundCount +
    " solved";
  if (secs === 0 && !busy) endRound();
}
function endRound() {
  if (!review || busy) return;
  const home = review.home,
    id = mode(),
    n = roundCount;
  if (id === "sprint") recordSprint(n);
  if (id === "boss" && bossAnswer)
    lastSpecial = { q: current(), code: bossAnswer, id: "boss" };
  const special = lastSpecial;
  restore();
  show(home);
  const title =
    id === "boss" && n
      ? "Boss defeated!"
      : modes[id][0] + (n === roundTotal ? " complete" : " finished");
  finish(
    title,
    n +
      " solved" +
      (id === "sprint" ? " · Personal best " + stats().bestSprint : "") +
      ". Your practice draft has been restored.",
  );
  $("summary").textContent = special ? "View notes" : "Review notes";
  $("summary").onclick = () =>
    special ? specialNotes(special) : recap(group(index));
  $("again").textContent = "Play again";
  $("again").onclick = () => launch(id);
}
$("modes").onclick = chooseMode;
$("profile").onclick = () => profile();
$("quests").onclick = () => profile("quests");
$("mute").onclick = () => {
  state.sound = !state.sound;
  syncMusic();
  hud();
  persist();
  if (state.sound) playSound("correct", true);
};
function lock(value) {
  busy = value;
  editor.readOnly = value;
  for (const b of document.querySelectorAll("main button,header button,select"))
    b.disabled = value;
  $("prev").disabled = value || index === start();
  run.disabled = value || !ready;
  syncPlanButton();
  $("status").textContent = value
    ? "Checking…"
    : ready
      ? "Python ready"
      : "Loading Python…";
}
function fail(output, reason, mark = true) {
  lock(false);
  $("flash").textContent = "";
  mood("think");
  if (mark) {
    if (!["boss", "predict"].includes(mode()))
      logCheck(index, false, false, reason);
    miss(index, mode());
    hud();
    praiseFor("Check the clue and retry");
    if (!["boss", "predict"].includes(mode())) {
      const r = record(index);
      r.missed++;
      r.stage = 0;
      r.due = Date.now() + day;
    }
    persist(false);
  }
  $("goal").textContent = current().out || "(no output)";
  $("actual").textContent = output || "(no output)";
  $("reason").textContent = reason;
  $("fix").textContent = reason.includes(current().mistake)
    ? ""
    : current().mistake || current().why;
  $("result").hidden = false;
  editor.focus({ preventScroll: true });
  $("result").scrollIntoView({ block: "nearest" });
}
async function highlight(ok, output, reason) {
  if (!ok) {
    fail(output, reason);
    return;
  }
  const before = structuredClone(state);
  const scheduled = state.records[index]?.due;
  const isSpecial = ["predict", "boss"].includes(mode());
  const first = !isSpecial && !golden(index),
    unaided = answerHidden() && !state.used[index];
  if (!isSpecial) {
    logCheck(index, true, unaided, "");
    const r = record(index);
    if (unaided) r.recall++;
    else r.guided++;
    if (!unaided) r.stage = 0;
    else if (r.due && r.due <= Date.now()) r.stage = Math.min(2, r.stage + 1);
    r.due = Date.now() + [1, 3, 7][r.stage] * day;
    state.answers[index] = { code: editor.value, alt: !!state.alt[index] };
    state.last[track()] = index;
  } else {
    lastSpecial = { q: current(), code: editor.value, id: mode() };
    if (mode() === "boss") bossAnswer = editor.value;
  }
  const gain = award({
    i: index,
    unaided,
    hidden: answerHidden(),
    alt: !!state.alt[index],
    mode: mode(),
    debug: !!current().starter,
  });
  if (state.today !== dateStamp()) {
    state.today = dateStamp();
    state.passes = 0;
  }
  state.passes++;
  const solve = mode() !== "predict" && {
    id: mode() === "boss" ? "boss-" + track() : base(index).id,
    title: current().title,
    first: gain.xp > 0,
    guided: !unaided,
    difficulty: isSpecial ? undefined : "Easy",
    xp: gain.xp,
    breakdown: gain.breakdown,
    review:
      mode() === "review" && scheduled && scheduled <= Date.now()
        ? String(scheduled)
        : undefined,
  };
  if (!(await saveReward(solve))) {
    Object.assign(state, before);
    lock(false);
    $("status").textContent =
      "Progress not saved. No rewards granted. Retry after resolving the storage conflict.";
    return;
  }
  if (queue) roundCount++;
  session++;
  progress();
  lock(true);
  celebrate(gain);
  $("status").textContent = "Correct!";
  $("announce").textContent = "Correct! " + current().title;
  setTimeout(() => {
    run.classList.remove("win");
    $("runText").textContent = "Run & check";
    run.querySelector("path").setAttribute("d", "M5 4v16l14-8z");
    run.querySelectorAll("i").forEach((el) => el.remove());
    lock(false);
    advance(true, first);
    if (lastSpecial && mode() === "predict") {
      $("last").hidden = false;
      $("lastTitle").textContent =
        "✓ Previous prediction · " + lastSpecial.q.title;
      $("why").textContent = lastSpecial.q.why;
      $("repeatLast").hidden = $("variation").hidden = true;
    }
    if (state.game.byte && !gain.rankUp)
      praiseFor(gain.message.split(" · ")[0]);
    $("announce").textContent = $("finish").hidden
      ? "Next exercise. " + current().title + ". " + current().prompt
      : $("finishTitle").textContent;
  }, 450);
}
function boot() {
  ready = false;
  lock(false);
  worker = runner();
  function unavailable() {
    clearTimeout(timer);
    ready = false;
    lock(false);
    $("status").textContent = "Reload to restart Python";
  }
  worker.onmessage = ({ data }) => {
    if (data.ready) {
      ready = true;
      lock(false);
      return;
    }
    if (data.error) {
      unavailable();
      return;
    }
    if (!busy) return;
    clearTimeout(timer);
    highlight(...data.result);
  };
  worker.onerror = unavailable;
}
function check() {
  if (!ready || busy) return;
  if (editor.value.length > 20000) {
    $("status").textContent = "Limit your answer to 20,000 characters.";
    return;
  }
  if (!editor.value.trim()) {
    editor.focus();
    $("status").textContent = "Type some code first";
    return;
  }
  if (mode() === "sprint" && Date.now() >= sprintEnd) {
    endRound();
    return;
  }
  if (state.sound) soundInit();
  $("result").hidden = true;
  lock(true);
  if (mode() === "predict") {
    highlight(
      editor.value.trimEnd() === current().out.trimEnd(),
      editor.value,
      "Compare each printed line with your prediction.",
    );
    return;
  }
  worker.postMessage({ ...current(), source: editor.value });
  timer = setTimeout(() => {
    worker.terminate();
    boot();
    fail(
      "",
      "Stopped after 4 seconds. Check whether your loop can finish.",
      false,
    );
  }, 4000);
}
function backup() {
  if (!review) return state;
  const copy = JSON.parse(JSON.stringify(state));
  copy.pos[track()] = review.home;
  for (const [k, v] of [
    ["drafts", review.draft],
    ["alt", review.alt],
    [
      "used",
      (!golden(review.i) && mode() !== "boss" && state.used[review.i]) ||
        review.used,
    ],
  ]) {
    if (v === undefined) delete copy[k][review.i];
    else copy[k][review.i] = v;
  }
  return copy;
}

async function replaceSave(data) {
  if (busy || !modal.open) throw Error("Return to Settings after grading");
  busy = true;
  modal.inert = true;
  try {
    await store.replace(backup(), data);
  } finally {
    busy = false;
    modal.inert = false;
  }
  modal.close();
  // Discard temporary mode state without writing old sprint stats over the import.
  clearInterval(roundClock);
  roundClock = null;
  practice = "learn";
  review = queue = null;
  Object.assign(state, data);
  window.dispatchEvent(new Event("bytebound:restored"));
  syncMusic();
  session = 0;
  go(state.pos[track()]);
}
$("settings").onclick = settings;
$("help").onclick = () => {
  openDialog("How to practice");
  for (const [title, copy] of [
    [
      "Welcome to Bytebound",
      "Select Learn to change modes. Click your level for stats, rewards and mastery. Click Quests to view daily goals. Settings lets you import a progress backup from your previous version.",
    ],
    [
      "Hidden answer bonus",
      "Hide the reference on your first clear for 10 extra XP. Replays earn no XP. For mastery, use Recall and keep the answer hidden the entire time.",
    ],
    [
      "Try the problem first",
      "Read the requirements, then type your own solution. Expand Expected output to check the format. Show answer reveals the solution only for this problem. Submit with Enter or Run & check. Correct answers open the next task automatically. Shift + Enter adds a line, or change Enter in Settings.",
    ],
    [
      "Arcade effects",
      "Click the speaker to enable audio. In Settings you can adjust typing volume, disable typing sounds or pause the landscape and idle animation. Reduced motion follows your device preference.",
    ],
    [
      "Keyboard controls",
      "Tab inserts four spaces. Press Escape then Tab to leave the editor, or Shift + Tab to go back. Command or Ctrl + Enter always checks your code.",
    ],
    [
      "Repeat from memory",
      "Every exercise starts with the solution hidden. Practice again clears the editor and keeps your completion. If you view the answer during an attempt, the pass counts as guided. Your track total counts each exercise once.",
    ],
    [
      "Review due",
      "Each new pass or correction schedules practice for tomorrow. Recall on the due date or later moves the next review to three days, then seven. Using the reference resets the interval to one day.",
    ],
    [
      "Read your notes",
      "Open View notes after a pass. Visit a numbered, completed exercise and choose Exercise notes for the full explanation. Topic recap lists every takeaway.",
    ],
    [
      "Offline checks",
      "Python runs on your device using Pyodide 0.27.7. Use the requested names and methods. Checks compare output, selected techniques and behavior on additional inputs. A run stops after four seconds. API tasks use simulated services and fictional credentials.",
    ],
    [
      "Keep your progress",
      "Settings lets you export and import progress. Back up before moving the file, switching browsers or clearing browser data.",
    ],
  ]) {
    element("h3", title);
    element("p", copy);
  }
};
$("review").onclick = () => {
  if (queue) {
    $("exitReview").click();
    return;
  }
  const list = due();
  openDialog("Review · " + tracks[track()]);
  element(
    "p",
    "Review with the reference hidden. Your regular drafts are restored when you leave review.",
  );
  if (!list.length) {
    const next = all()
      .map((i) => state.records[i]?.due)
      .filter(Boolean)
      .sort((a, b) => a - b)[0];
    element(
      "p",
      next
        ? "Your next review is due " + new Date(next).toLocaleString() + "."
        : "Your first answer will schedule a review for tomorrow.",
    );
  } else {
    const b = element("button", "Start review · " + list.length);
    b.id = "startReview";
    b.onclick = () => {
      modal.close();
      catchup = false;
      beginRound("review", list);
    };
    const ol = element("ol", "");
    for (const i of list)
      element("li", topics[group(i)].name + " · " + label(i), ol);
  }
};
$("exitReview").onclick = () => {
  if (mode() === "sprint") {
    endRound();
    return;
  }
  const home = review.home;
  restore();
  show(home);
};
$("expand").onclick = () =>
  mode() === "predict" && lastSpecial
    ? specialNotes(lastSpecial)
    : notes(state.last[track()]);
$("repeatLast").onclick = () => {
  const i = state.last[track()];
  repeat(i, state.answers[i]?.alt);
};
$("variation").onclick = () => {
  const i = state.last[track()];
  repeat(i, !state.answers[i]?.alt);
};
$("notes").onclick = () => notes(index);
$("recap").onclick = () => recap(recapId);
$("summary").onclick = () => recap(group(index));
$("again").onclick = () => repeat(group(index) * 10, false);

$("reference").onclick = () => {
  if (queue) review.hidden = !review.hidden;
  else state.hidden[track()] = !state.hidden[track()];
  reference();
  lines();
  persist();
};
$("prev").onclick = () => go(index - 1);
$("next").onclick = () => {
  if (queue) {
    $("flash").textContent = "";
    advance(false);
    return;
  }
  catchup = false;
  advance(false);
};
$("clear").onclick = $("retry").onclick = () =>
  reset(index, !!state.alt[index], mode() !== "debug");
editor.oninput = (e) => {
  if (e && !e.isComposing && !busy) {
    const type = e.inputType || "";
    if (type === "insertText" || type === "insertFromComposition")
      tap(e.data === " " ? "space" : "key");
    else if (
      type === "deleteContentBackward" ||
      type === "deleteContentForward"
    )
      tap("erase");
    else if (type === "insertLineBreak" || type === "insertParagraph")
      tap("enter");
  }
  mood("typing");
  if (ready) $("status").textContent = "Python ready";
  saveCode();
  $("result").hidden = true;
  typingFx.input(e);
};
editor.onscroll = sync;
let releaseTab = false;
editor.onblur = () => {
  releaseTab = false;
};
function fitsSelection(length) {
  return (
    editor.value.length -
      (editor.selectionEnd - editor.selectionStart) +
      length <=
    editor.maxLength
  );
}
editor.onkeydown = (e) => {
  if (e.isComposing || busy) return;
  if (e.key === "Escape") {
    releaseTab = true;
    return;
  }
  const release = releaseTab;
  releaseTab = false;
  if (e.key === "Tab" && !e.shiftKey && !release) {
    e.preventDefault();
    if (!fitsSelection(4)) return;
    tap("space");
    editor.setRangeText(
      "    ",
      editor.selectionStart,
      editor.selectionEnd,
      "end",
    );
    editor.oninput();
  }
  if (e.key === "Enter") {
    e.preventDefault();
    if (e.metaKey || e.ctrlKey || (state.enter && !e.shiftKey)) {
      if (!e.repeat) check();
      return;
    }
    const line = editor.value.slice(0, editor.selectionStart).split("\n").pop();
    const insert =
      "\n" +
      line.match(/^ */)[0] +
      (line.trimEnd().endsWith(":") ? "    " : "");
    if (!fitsSelection(insert.length)) return;
    tap("enter");
    editor.setRangeText(
      insert,
      editor.selectionStart,
      editor.selectionEnd,
      "end",
    );
    editor.oninput();
    const y =
      editor.value.slice(0, editor.selectionStart).split("\n").length *
      parseFloat(getComputedStyle(editor).lineHeight);
    if (y > editor.scrollTop + editor.clientHeight)
      editor.scrollTop = y - editor.clientHeight;
    sync();
  }
};
window.addEventListener("resize", lines);
window.addEventListener("focus", updateStats);
setInterval(updateStats, 60000);
run.onclick = check;
installHome({
  state,
  level: () => stats().level,
  async pay(home, wallet) {
    await store.save({ ...backup(), home, wallet }, (message) => {
      $("save").textContent = message;
    });
    if (!(await store.flushed())) return false;
    Object.assign(state, { home, wallet });
    refreshWallet();
    return true;
  },
  drawPlayer,
  syncMusic,
  mode,
  busy: () => busy,
  finishSprint: endRound,
  save: async () => {
    try {
      persist();
      return await store.flushed();
    } catch {
      return false;
    }
  },
  explain(title, text, finish) {
    openDialog(title);
    element("p", text);
    if (!finish) return;
    addAction("Keep playing", "staySprint", () => modal.close());
    addAction("Finish & go Home", "finishSprintHome", () => {
      modal.close();
      finish();
    });
    $("staySprint").focus();
  },
});
const launchCourse = mountMentor({
  state,
  persist: (attempt, solve) => {
    if (solve) return saveReward(solve, attempt);
    persist(undefined, attempt);
    return store.flushed();
  },
  sound: (kind) => {
    if (kind === "correct") updateStats();
    if (state.sound) playSound(kind);
  },
  leaveRound: () => {
    if (review) go(review.home);
  },
  available: () => !busy && !modal.open && mode() !== "sprint",
  play: practiceFocus,
});
show(index);
if (
  !state.labs.active &&
  !Object.keys(state.done).length &&
  !Object.keys(state.drafts).length
) {
  const quick = addAction(
    "Import prior progress",
    "quickImport",
    () => {
      settings();
      $("import").scrollIntoView({ block: "center" });
    },
    $("save"),
  );
  $("save").replaceChildren(quick);
}

boot();
