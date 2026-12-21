import { coinReward, type Solve } from "../wallet/model";
import type { Attempt } from "../storage/progress";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { relationalExample } from "./relational";
import { guides } from "./topicGuide";
import { rows } from "./content";
import { challenges, complete, points, type Track } from "./challenges";
import { ChallengeNav } from "./ChallengeNav";
import { run } from "./run";
import type { Labs } from "./state";

type Props = {
  language: Track;
  syncPractice?: (
    id: string,
    pick: (id: string) => void,
    busy: boolean,
  ) => void;
  resume?: () => void;
  game: { xp: number };
  celebrate: () => void;
  labs: Labs;
  persist: () => Promise<boolean>;
  confirm: (attempt: Attempt, solve?: Omit<Solve, "day">) => Promise<boolean>;
  home: () => void;
};
export function Lab({
  language,
  syncPractice,
  resume,
  labs,
  persist,
  confirm,
  home,
  game,
  celebrate,
}: Props) {
  const list = challenges[language];
  const [tier, filter] = useState("All");
  const last = list.findIndex(
    (q) => q.id === (labs.positions?.[language] ?? labs.last),
  );
  const [index, change] = useState(
    last >= 0
      ? last
      : Math.max(
          0,
          list.findIndex((q) => !labs.done[q.id]),
        ),
  );
  const lesson = list[index];
  const [answer, reveal] = useState(false);
  const [code, set] = useState(labs.drafts[lesson.id] ?? "");
  const [result, report] = useState<{ ok: boolean; message: string }>();
  const [busy, wait] = useState(false);
  const stop = useRef(() => {});
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => () => stop.current(), []);
  const [storageError, setStorageError] = useState(false);
  async function saveDraft() {
    setStorageError(!(await persist()));
  }
  function remember(id: string) {
    labs.last = id;
    (labs.positions ??= {})[language] = id;
    saveDraft();
  }
  function select(i: number) {
    if (busy) return;
    stop.current();
    wait(false);
    change(i);
    remember(list[i].id);
    report(undefined);
    set(labs.drafts[list[i].id] ?? "");
    reveal(false);
    if (matchMedia("(min-width: 541px)").matches)
      input.current?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    syncPractice?.(
      lesson.id,
      (id) => select(list.findIndex((q) => q.id === id)),
      busy,
    );
  }, [lesson.id, busy, syncPractice]);
  const visible = list
    .map((_, i) => i)
    .filter((i) => tier === "All" || list[i].difficulty === tier);
  const nextIndex = visible[visible.indexOf(index) + 1];
  function choose(level: string) {
    if (busy) return;
    filter(level);
    if (level === "All" || lesson.difficulty === level) return;
    const sameTopic = list.findIndex(
      (q) =>
        q.topic === lesson.topic && q.difficulty === level && !labs.done[q.id],
    );
    if (sameTopic >= 0) return select(sameTopic);
    const fresh = list.findIndex(
      (q) => q.difficulty === level && !labs.done[q.id],
    );
    select(fresh >= 0 ? fresh : list.findIndex((q) => q.difficulty === level));
  }
  function check() {
    if (!code.trim() || busy) return;
    wait(true);
    stop.current = run(lesson, code, async ({ ok, message }) => {
      const attempt = {
        exercise: lesson.id,
        version: 1,
        variant: lesson.difficulty,
        passed: ok,
      };
      if (ok) {
        const xp = complete(labs, lesson, game);
        const next = list.find((q) => !labs.done[q.id])?.id ?? lesson.id;
        const last = labs.last;
        const positions = labs.positions;
        labs.last = next;
        labs.positions = { ...positions, [language]: next };
        const saved = await confirm(attempt, {
          id: lesson.id,
          title: lesson.title,
          first: xp > 0,
          guided: !!labs.guided?.[lesson.id],
          difficulty: lesson.difficulty,
          xp,
        });
        setStorageError(!saved);
        if (!saved) {
          if (xp) delete labs.done[lesson.id];
          game.xp -= xp;
          labs.last = last;
          labs.positions = positions;
          wait(false);
          report({
            ok: false,
            message:
              "Correct solution. Progress could not be saved. No XP awarded.",
          });
          return;
        }
        message += xp
          ? " +" +
            xp +
            " XP · +" +
            coinReward(lesson.difficulty, !!labs.guided?.[lesson.id]) +
            " coins"
          : " Replay · 0 XP";
        celebrate();
      } else {
        setStorageError(!(await confirm(attempt)));
      }
      wait(false);
      report({ ok, message });
    });
  }
  const reward = points(labs, lesson);
  return (
    <div className="lab">
      {!syncPractice && (
        <ChallengeNav
          {...{ language, labs, list, index, tier, choose, home, select }}
        />
      )}
      <div className="labMeta">
        <small>
          {language.toUpperCase()} ·{" "}
          {syncPractice
            ? "Challenge " + ((index % 10) + 1) + " / 10"
            : index + 1 + " / " + list.length}
        </small>
        <b>
          <span className="tierMark" data-tier={lesson.difficulty} />
          {lesson.difficulty}
        </b>
        <b>
          {!reward
            ? "Replay · 0 XP"
            : (labs.guided?.[lesson.id] ? "Guided · " : "First clear · ") +
              "+" +
              reward +
              " XP · +" +
              coinReward(lesson.difficulty, !!labs.guided?.[lesson.id]) +
              " coins"}
        </b>
      </div>
      {lesson.topic && (
        <details className="labHint" key={lesson.topic}>
          <summary>Topic notes · {lesson.topic}</summary>
          <p>{guides[lesson.topic]}</p>
        </details>
      )}
      <h2>{lesson.title}</h2>
      <p>{lesson.prompt}</p>
      <pre className="example">
        {lesson.relational && relationalExample + "\n\n"}
        {lesson.example}
        {language === "SQL" &&
          !lesson.relational &&
          !lesson.write &&
          "\n" + rows.map((row) => row.join("  ·  ")).join("\n")}
      </pre>
      {lesson.hints?.map((hint, i) => (
        <details key={lesson.id + i} className="labHint">
          <summary>Hint {i + 1}</summary>
          <p>{hint}</p>
        </details>
      ))}
      <div className="card">
        <div className="tab split">
          <strong>Your code</strong>
          <div className="row">
            <button
              className="plain"
              disabled={busy}
              onClick={() => {
                if (!answer && !labs.done[lesson.id]) {
                  (labs.guided ??= {})[lesson.id] = true;
                  saveDraft();
                }
                reveal(!answer);
              }}
            >
              {answer ? "Hide" : "Show"} answer
            </button>
            <button
              className="plain"
              disabled={busy}
              onClick={() => {
                labs.drafts[lesson.id] = "";
                select(index);
              }}
            >
              Clear
            </button>
          </div>
        </div>
        {answer && <pre className="solution">{lesson.answer}</pre>}
        <textarea
          aria-label={language + " code"}
          ref={input}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={5000}
          value={code}
          readOnly={busy}
          placeholder={
            language === "Python" || language === "API Engineering"
              ? "def " +
                lesson.id.slice(lesson.id.indexOf("_") + 1) +
                "(value):"
              : lesson.moduleSource
                ? "export function " + lesson.id.slice(3) + "(value) { … }"
                : lesson.asynchronous
                  ? "async function " + lesson.id.slice(3) + "(value) { … }"
                  : lesson.cases
                    ? "function " + lesson.id.slice(3) + "(value) { … }"
                    : lesson.write
                      ? "Write SQL for this temporary database…"
                      : lesson.relational
                        ? "SELECT …"
                        : "SELECT … FROM tasks"
          }
          onChange={(e) => {
            set(e.target.value);
            report(undefined);
            labs.drafts[lesson.id] = e.target.value;
            remember(lesson.id);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              check();
            }
          }}
        />
        <div className="bar split">
          <span>⌘ / Ctrl + Enter to check</span>
          <div className="row">
            <button
              className="go"
              disabled={busy || !code.trim()}
              onClick={check}
            >
              Run &amp; check
            </button>
            <button
              disabled={busy}
              onClick={() =>
                nextIndex === undefined
                  ? tier === "All"
                    ? (resume ?? home)()
                    : choose("All")
                  : select(nextIndex)
              }
            >
              {nextIndex === undefined
                ? tier === "All"
                  ? resume
                    ? "Resume topic"
                    : "Courses"
                  : "All levels"
                : "Next →"}
            </button>
          </div>
        </div>
      </div>
      {storageError && (
        <p role="alert">
          Save failed. Copy your code and check other open tabs or browser
          storage before reloading.
        </p>
      )}
      <p role="status">{busy ? "Checking…" : result?.message}</p>
      {(answer || result) && <p>{lesson.why}</p>}
      {result?.ok && lesson.transfer && (
        <p>
          <b>Try next</b> · {lesson.transfer}
        </p>
      )}
      {!labs.done[lesson.id] && (
        <small>
          Showing the answer halves first-clear XP, even if you hide it again.
          {lesson.hints && " Hints are free."}
        </small>
      )}
    </div>
  );
}
