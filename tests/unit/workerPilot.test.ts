import { afterEach, expect, test, vi } from "vitest";
import { runner } from "../../src/runner/client";
import { pilotExercise, pythonWorker } from "../../src/labs/python.worker";

vi.mock("../../src/runner/client", () => ({ runner: vi.fn() }));

const request = {
  lesson: {
    id: "api_title",
    cases: [
      [{ tags: [true, null, 'x"y'] }, "Read"],
      [{ tags: [false] }, "Missing"],
    ] as [unknown, unknown][],
  },
  code: "def title(response): return response['title']",
};

test("pilot cases call a named function using Python literals without print", () => {
  expect(pilotExercise(request)).toMatchObject({
    source: request.code,
    out: "",
    cases: [
      ['title({"tags": [True, None, "x\\"y"]})', "Read"],
      ['title({"tags": [False]})', "Missing"],
    ],
  });
  for (const lesson of [
    { ...request.lesson, id: "py_x()" },
    { id: "py_x", cases: [] },
  ]) {
    expect(() => pilotExercise({ ...request, lesson })).toThrow();
  }
});

function setup() {
  vi.useFakeTimers();
  const sandbox = {
    terminate: vi.fn(),
    postMessage: vi.fn(),
    onmessage: vi.fn(),
    onerror: vi.fn(),
  };
  vi.mocked(runner).mockReturnValue(sandbox);
  const worker = pythonWorker();
  const result = (worker.onmessage = vi.fn());
  const failure = (worker.onerror = vi.fn());
  worker.postMessage(request);
  return { sandbox, worker, result, failure };
}

afterEach(() => {
  vi.useRealTimers();
});

test("the sandbox receives one request and only one result is accepted", () => {
  const { sandbox, worker, result, failure } = setup();
  worker.postMessage(request);
  expect(sandbox.postMessage).not.toHaveBeenCalled();
  sandbox.onmessage({ data: { ready: true } });
  expect(sandbox.postMessage).toHaveBeenCalledExactlyOnceWith(
    pilotExercise(request),
  );
  sandbox.onmessage({ data: { result: [false, "", "Wrong type"] } });
  sandbox.onmessage({ data: { result: [true, "", ""] } });
  vi.runAllTimers();
  expect(result).toHaveBeenCalledExactlyOnceWith({
    data: { ok: false, message: "Wrong type" },
  });
  expect(sandbox.terminate).toHaveBeenCalledTimes(1);
  expect(failure).not.toHaveBeenCalled();
});

test("slow startup and runaway solutions are runtime failures, never grades", () => {
  for (const ready of [false, true]) {
    const { sandbox, result, failure } = setup();
    if (ready) sandbox.onmessage({ data: { ready: true } });
    vi.advanceTimersByTime(ready ? 4000 : 30000);
    sandbox.onmessage({ data: { result: [true, "", ""] } });
    expect(failure).toHaveBeenCalledTimes(1);
    expect(result).not.toHaveBeenCalled();
    expect(sandbox.terminate).toHaveBeenCalledTimes(1);
  }
});

test("leaving a pilot before startup suppresses late grades", () => {
  const { sandbox, worker, result, failure } = setup();
  worker.terminate();
  sandbox.onmessage({ data: { ready: true } });
  sandbox.onmessage({ data: { result: [true, "", ""] } });
  vi.runAllTimers();
  expect(sandbox.postMessage).not.toHaveBeenCalled();
  expect(result).not.toHaveBeenCalled();
  expect(failure).not.toHaveBeenCalled();
});
