import { pythonLiteral } from "./pythonLiteral";
import { runner } from "../runner/client";
import type { Lesson } from "./content";

type Request = { lesson: Pick<Lesson, "id" | "cases">; code: string };
type Result = { ok: boolean; message: string };

export function pilotExercise({ lesson, code }: Request) {
  const name = /^(?:py|api)_([A-Za-z_]\w*)$/.exec(lesson.id)?.[1];
  if (!name || !lesson.cases?.length) throw Error("Invalid pilot exercise");
  return {
    source: code,
    out: "",
    mistake: "Return the answer instead of printing it.",
    cases: lesson.cases.map(([input, expected]) => [
      name + "(" + pythonLiteral(input) + ")",
      expected,
    ]),
  };
}

export function pythonWorker() {
  let client: ReturnType<typeof runner> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  function terminate() {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    client?.terminate();
  }
  function fail() {
    if (stopped) return;
    terminate();
    worker.onerror();
  }
  const worker = {
    terminate,
    onmessage: (_event: { data: Result }) => {},
    onerror: () => {},
    postMessage(request: Request) {
      if (client || stopped) return;
      try {
        const exercise = pilotExercise(request);
        const sandbox = runner();
        client = sandbox;
        timer = setTimeout(fail, 30000);
        sandbox.onerror = fail;
        sandbox.onmessage = ({ data }) => {
          if (stopped) return;
          if ("ready" in data) {
            clearTimeout(timer);
            timer = setTimeout(fail, 4000);
            sandbox.postMessage(exercise);
          } else if ("result" in data) {
            const [ok, , reason] = data.result;
            terminate();
            const message = ok ? "All checks passed." : reason;
            worker.onmessage({ data: { ok, message } });
          } else fail();
        };
      } catch {
        fail();
      }
    },
  };
  return worker;
}
