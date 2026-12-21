import type { Lesson } from "./content";
import { pythonWorker } from "./python.worker";

type Result = { ok: boolean; message: string };

export function run(
  lesson: Lesson,
  code: string,
  done: (result: Result) => void,
) {
  const python = /^(py|api)_/.test(lesson.id);
  const worker = python
    ? pythonWorker()
    : new Worker(new URL("./grade.worker.ts", import.meta.url), {
        type: "module",
      });
  let active = true;
  const timer = setTimeout(
    () =>
      finish({
        ok: false,
        message:
          "Check timed out. Check for a loop or a large query and retry.",
      }),
    python ? 35000 : 5000,
  );
  function stop() {
    active = false;
    clearTimeout(timer);
    worker.terminate();
  }
  function finish(result: Result) {
    if (!active) return;
    stop();
    done(result);
  }
  worker.onmessage = ({ data }: { data: Result }) => finish(data);
  worker.onerror = () =>
    finish({
      ok: false,
      message:
        "The checker stopped. Check for an endless loop or reload online and retry.",
    });
  worker.postMessage({ lesson, code });
  return stop;
}
