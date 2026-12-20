import { useEffect, useState } from "react";
import { runner } from "../runner/client";
import { probes } from "./path";
import type { Plan } from "./profile";
type Score = NonNullable<Plan["checks"]>[number];
export function Placement({ finish }: { finish: (v?: Score[]) => void }) {
  const [scores, save] = useState<Score[]>([]);
  const [answer, set] = useState("");
  const [result, grade] = useState<Score>();
  const [status, tell] = useState("");
  const [busy, wait] = useState(false);
  const [worker] = useState(() => ({
    current: null as ReturnType<typeof runner> | null,
    timer: undefined as ReturnType<typeof setTimeout> | undefined,
  }));
  const topic = probes[scores.length],
    q = topic.items[0];
  useEffect(
    () => () => {
      clearTimeout(worker.timer);
      worker.current?.terminate();
    },
    [worker],
  );
  function check() {
    if (!answer.trim() || busy) return;
    wait(true);
    tell("Preparing Python…");
    const client = runner();
    worker.current = client;
    worker.timer = setTimeout(failed, 30000);
    function stop() {
      clearTimeout(worker.timer);
      client.terminate();
      wait(false);
    }
    function failed() {
      stop();
      tell(
        "Couldn’t finish running Python. Retry or skip. No result recorded.",
      );
    }
    client.onerror = failed;
    client.onmessage = ({ data }) => {
      if ("ready" in data) {
        clearTimeout(worker.timer);
        worker.timer = setTimeout(failed, 4000);
        tell("Checking…");
        client.postMessage({ ...q, source: answer });
      } else if ("error" in data) failed();
      else if ("result" in data) {
        stop();
        grade(data.result[0] ? "pass" : "miss");
        tell(
          data.result[0] ? "Passed!" : "Worth practicing. " + data.result[2],
        );
      }
    };
  }
  function next() {
    const updated: Score[] = [...scores, result ?? "skip"];
    if (updated.length === 3) return finish(updated);
    save(updated);
    set("");
    tell("");
    grade(undefined);
  }
  return (
    <>
      <small>Placement {scores.length + 1} / 3 · No XP or streak changes</small>
      <h2>{topic.name}</h2>
      <p>{q.prompt}</p>
      <textarea
        aria-label="Placement code"
        placeholder="# Write Python here"
        value={answer}
        onChange={(e) => set(e.target.value)}
        maxLength={20000}
        disabled={busy || !!result}
        spellCheck={false}
      />
      <p role="status">{status}</p>
      {result && <p>{q.why}</p>}
      <div className="replies">
        {!result && (
          <button
            className="go"
            disabled={busy || !answer.trim()}
            onClick={check}
          >
            Check code
          </button>
        )}
        <button className={result ? "go" : ""} disabled={busy} onClick={next}>
          {result ? "Continue" : "Skip question"}
        </button>
        <button onClick={() => finish()}>Cancel check</button>
      </div>
    </>
  );
}
