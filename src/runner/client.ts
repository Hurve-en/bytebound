import frameHTML from "./frame.html?raw";
import workerSource from "./python.js?raw";
import bindings from "./bindings.py?raw";
import checker from "./checker.py?raw";

type Grade = [boolean, string, string];
type EventData = { ready: true } | { error: string } | { result: Grade };
const runtime = "/runtime/0.27.7/";
async function get(name: string) {
  const r = await fetch(runtime + name);
  if (!r.ok) throw new Error("Missing Python runtime asset " + name);
  return r;
}
async function assets() {
  const [loader, wasm, ...binary] = await Promise.all(
    [
      "pyodide.js",
      "pyodide.asm.js",
      "pyodide.asm.wasm",
      "python_stdlib.zip",
      "pyodide-lock.json",
    ].map(get),
  );
  const files = await Promise.all(
    binary.map(
      async (r) => [r.url.split("/").pop()!, await r.arrayBuffer()] as const,
    ),
  );
  return {
    source: [await loader.text(), await wasm.text(), workerSource].join("\n"),
    assets: Object.fromEntries(files),
    checker: bindings + "\n" + checker,
  };
}
// The first page may go offline before the service worker takes control.
// Share immutable runtime binaries, never Python state, between isolated workers.
let cached: ReturnType<typeof assets> | undefined;
function runtimeFiles() {
  return (cached ??= assets().catch((error) => {
    cached = undefined;
    throw error;
  }));
}
// Only a private message port crosses the boundary. No cookies or storage access.
export function runner() {
  const frame = document.createElement("iframe");
  const { port1, port2 } = new MessageChannel();
  let stopped = false,
    ready = false,
    sequence = 0,
    pending = 0;
  const client = {
    onmessage: (_e: { data: EventData }) => {},
    onerror: () => {},
    postMessage(exercise: unknown) {
      if (!ready || pending || stopped) throw Error("Runner unavailable");
      pending = ++sequence;
      port1.postMessage({ id: pending, exercise });
    },
    terminate() {
      stopped = true;
      port1.close();
      port2.close();
      frame.remove();
    },
  };
  const fail = (err: unknown) => {
    if (!stopped) {
      console.error("Runner", err);
      client.terminate();
      client.onerror();
    }
  };
  port1.onmessage = ({ data }) => {
    if (stopped || !data) return;
    if (data.error) {
      fail(data.error);
      return;
    }
    if (!ready && data.ready === true) {
      ready = true;
      client.onmessage({ data: { ready: true } });
      return;
    }
    if (!pending || pending !== data.id) return;
    const r = data.result;
    if (
      !Array.isArray(r) ||
      typeof r[0] !== "boolean" ||
      typeof r[1] !== "string" ||
      typeof r[2] !== "string"
    )
      return;
    pending = 0;
    client.onmessage({ data: { result: [r[0], r[1], r[2]] } });
  };
  frame.hidden = true;
  frame.title = "Isolated Python runner";
  frame.sandbox.add("allow-scripts");
  frame.srcdoc = frameHTML;
  frame.onload = () => {
    runtimeFiles()
      .then((payload) => {
        if (!stopped) frame.contentWindow!.postMessage(payload, "*", [port2]);
      })
      .catch(fail);
  };
  document.body.append(frame);
  return client;
}
