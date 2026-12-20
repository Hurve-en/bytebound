import "./example.css";
export function Example({ code, topic }: { code: string; topic?: string }) {
  const lang = topic?.split(":")[0];
  const label =
    lang === "python"
      ? "Python"
      : lang === "sql"
        ? "SQL"
        : lang === "javascript" || lang === "js"
          ? "JavaScript"
          : "Code";
  return (
    <figure className="byteExample">
      <figcaption>{label} example</figcaption>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </figure>
  );
}
