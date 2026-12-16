// Boot inside an opaque-origin worker. All runtime assets arrive from the host.
self.onmessage = async ({ data: { assets, checker } }) => {
  self.fetch = async (url) => {
    const name = String(url).split("/").pop();
    if (!Object.hasOwn(assets, name))
      throw Error("Module is unavailable offline.");
    return new Response(assets[name], {
      headers: {
        "Content-Type": name.endsWith(".wasm")
          ? "application/wasm"
          : "application/octet-stream",
      },
    });
  };
  try {
    const py = await loadPyodide({ indexURL: "https://local.invalid/" });
    py.runPython(checker);
    const grade = py.globals.get("grade");
    self.onmessage = ({ data: { id, exercise } }) => {
      try {
        const proxy = grade(JSON.stringify(exercise));
        try {
          postMessage({ id, result: proxy.toJs() });
        } finally {
          proxy.destroy();
        }
      } catch (error) {
        postMessage({ error: String(error) });
      }
    };
    postMessage({ ready: true });
  } catch (error) {
    postMessage({ error: String(error) });
  }
};
