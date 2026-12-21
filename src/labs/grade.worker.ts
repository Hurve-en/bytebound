import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import variant from "@jitl/quickjs-singlefile-cjs-release-sync";
import initSql from "sql.js/dist/sql-wasm-inline.js";
import { gradeSQL } from "./sqlGrade";
import { gradeJS } from "./jsGrade";

self.onmessage = async ({ data: { lesson, code } }) => {
  try {
    const message = lesson.cases
      ? gradeJS(await newQuickJSWASMModuleFromVariant(variant), lesson, code)
      : gradeSQL(await initSql(), lesson, code);
    self.postMessage({
      ok: !message,
      message: message || "All checks passed.",
    });
  } catch (e) {
    self.postMessage({
      ok: false,
      message: String((e as Error)?.message || e).slice(0, 250),
    });
  }
};
