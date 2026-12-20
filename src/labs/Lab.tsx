import { useEffect, useRef, useState } from "react";
import { courses, rows, type Language } from "./content";
import type { Labs } from "./state";

type Props = {
  language: Language;
  labs: Labs;
  persist: () => void;
  home: () => void;
};
export function Lab({ language, labs, persist, home }: Props) {
  const list = courses[language];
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
  function remember(id: string) {
    labs.last = id;
    (labs.positions ??= {})[language] = id;
    persist();
  }
  function select(i: number) {
    stop.current();
    wait(false);
    change(i);
    remember(list[i].id);
    report(undefined);
    set(labs.drafts[list[i].id] ?? "");
    reveal(false);
    input.current?.focus();
  }
  function check() {
    if (!code.trim() || busy) return;
    wait(true);
    const worker = new Worker(new URL("./grade.worker.ts", import.meta.url), {
      type: "module",
    });
    const timer = setTimeout(
      () =>
        finish(
          false,
          "Stopped after 5 seconds. Check your loop or query and try again.",
        ),
      5000,
    );
    stop.current = () => {
      clearTimeout(timer);
      worker.terminate();
    };
    function finish(ok: boolean, message: string) {
      stop.current();
      wait(false);
      report({ ok, message });
      if (ok) {
        labs.done[lesson.id] = true;
        const next = list.find((q) => !labs.done[q.id]);
        remember(next?.id ?? lesson.id);
      }
    }
    worker.onmessage = ({ data }) => finish(data.ok, data.message);
    worker.onerror = () =>
      finish(
        false,
        "Runtime unavailable. Reload the app online once and retry.",
      );
    worker.postMessage({ lesson, code });
  }
  return (
    <div className="lab">
      <div className="labTopics">
        <button onClick={home}>{language} ▾</button>
        <div className="labSteps" aria-label="Exercises">
          {list.map((q, i) => (
            <button
              key={q.id}
              aria-label={q.title}
              title={q.title}
              aria-current={i === index ? "step" : undefined}
              data-done={!!labs.done[q.id]}
              onClick={() => select(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <strong>
          {list.filter((q) => labs.done[q.id]).length} / {list.length} complete
        </strong>
      </div>
      <small>
        {language.toUpperCase()} · EXERCISE {index + 1} / {list.length}
      </small>
      <h2>{lesson.title}</h2>
      <p>{lesson.prompt}</p>
      <pre className="example">
        {lesson.example}
        {language === "SQL" &&
          "\n" + rows.map((row) => row.join("  ·  ")).join("\n")}
      </pre>
      <div className="card">
        <div className="tab split">
          <strong>Your code</strong>
          <div className="row">
            <button className="plain" onClick={() => reveal(!answer)}>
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
            lesson.cases
              ? "function " + lesson.id.slice(3) + "(value) { … }"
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
                index === list.length - 1 ? home() : select(index + 1)
              }
            >
              {index === list.length - 1 ? "Finish" : "Next →"}
            </button>
          </div>
        </div>
      </div>
      <p role="status">{busy ? "Checking…" : result?.message}</p>
      {(answer || result) && <p>{lesson.why}</p>}
      <small>Practice only · Saves course progress without XP.</small>
    </div>
  );
}
