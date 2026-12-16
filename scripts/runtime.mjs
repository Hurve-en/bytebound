import { mkdir, copyFile } from "node:fs/promises";
const dir = "public/runtime/0.27.7";
await mkdir(dir, { recursive: true });
for (const file of [
  "pyodide.js",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
]) {
  await copyFile("node_modules/pyodide/" + file, dir + "/" + file);
}
