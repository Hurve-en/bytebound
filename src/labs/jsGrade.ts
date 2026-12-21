import {
  shouldInterruptAfterDeadline,
  type QuickJSWASMModule,
  type QuickJSHandle,
} from "quickjs-emscripten-core";
import { browserSetup } from "./browserPractice";
import type { Lesson } from "./content";

function evaluate(
  engine: QuickJSWASMModule,
  q: Lesson,
  code: string,
  input: unknown,
) {
  const ctx = engine.newContext();
  const rt = ctx.runtime;
  rt.setMemoryLimit(8388608);
  rt.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + 600));
  const name = q.id.slice(3);
  const arg = JSON.stringify(input);
  try {
    const execute = (source: string) =>
      ctx.unwrapResult(ctx.evalCode(source, "practice.js", { type: "global" }));
    const readResult = (value: QuickJSHandle) => {
      const serialize = execute(`value => JSON.stringify(value, (_, item) => {
        if (item instanceof Promise) throw Error("Return a synchronous result here.");
        if (typeof item === "undefined" || typeof item === "function" ||
          typeof item === "symbol" || (typeof item === "number" && !Number.isFinite(item)))
          throw Error("Return a JSON value. Check missing entries and use null when requested.");
        return item;
      })`);
      try {
        const json = ctx.unwrapResult(
          ctx.callFunction(serialize, ctx.undefined, value),
        );
        return JSON.parse(json.consume((v) => ctx.getString(v)));
      } finally {
        serialize.dispose();
      }
    };
    if (q.moduleSource) {
      rt.setModuleLoader((id) => {
        if (id === "tools") return q.moduleSource!;
        if (id === "answer") return code;
        throw Error("Only the tools module is provided.");
      });
      const entry = ctx.unwrapResult(
        ctx.evalCode(
          "import {" +
            name +
            " as solve} from 'answer'; globalThis.result=solve(" +
            arg +
            ");",
          "entry.js",
          { type: "module" },
        ),
      );
      entry.dispose();
    }
    const fetchTask = q.asynchronous && q.browser;
    if (q.inspect || q.browser) {
      execute(
        browserSetup +
          "\nconst input=" +
          arg +
          ";" +
          (fetchTask
            ? `
        let requested=false;
        async function fetch(url){
          if(url!=="/data") throw Error("Use the provided URL");
          requested=true;
          const [status,body]=input;
          return {status,ok:status>=200&&status<300,json:async()=>body}
        }`
            : ""),
      ).dispose();
    }
    const call = name + "(" + (fetchTask ? '"/data"' : arg) + ")";
    const result = execute(
      q.moduleSource
        ? "globalThis.result"
        : "(()=>{" +
            code +
            "\n;return " +
            call +
            "})()" +
            (q.inspect ? ";" + q.inspect : ""),
    );
    try {
      if (!q.asynchronous) return readResult(result);
      ctx.unwrapResult(rt.executePendingJobs(1000));
      const state = ctx.getPromiseState(result);
      if (state.type === "pending")
        throw Error("Expected a settled Promise. Check pending operations.");
      if (state.type === "rejected") {
        const why = ctx.dump(state.error);
        state.error.dispose();
        throw Error(
          "Promise rejected: " + String(why?.message ?? why).slice(0, 120),
        );
      }
      if (state.notAPromise)
        throw Error("Expected a Promise. Try an async function.");
      try {
        if (fetchTask && !execute("requested").consume((v) => ctx.dump(v)))
          throw Error("Call fetch with the provided URL.");
        return readResult(state.value);
      } finally {
        state.value.dispose();
      }
    } finally {
      result.dispose();
    }
  } finally {
    ctx.dispose();
  }
}

function equal(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (
    !a ||
    !b ||
    typeof a !== "object" ||
    typeof b !== "object" ||
    Array.isArray(a) !== Array.isArray(b)
  )
    return false;
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(a).every(
      ([k, v]) =>
        Object.hasOwn(b, k) && equal(v, (b as Record<string, unknown>)[k]),
    )
  );
}

export function gradeJS(engine: QuickJSWASMModule, q: Lesson, code: string) {
  for (const [input, expected] of q.cases!) {
    const actual = evaluate(engine, q, code, input);
    if (!equal(actual, expected))
      return (
        "Input " +
        JSON.stringify(input) +
        " returned " +
        String(JSON.stringify(actual)).slice(0, 120) +
        ". Expected " +
        JSON.stringify(expected) +
        "."
      );
  }
  return "";
}
