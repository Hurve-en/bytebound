import { Fragment, useSyncExternalStore } from "react";
import type { Lesson } from "../catalog";
type Task = { title: string; rows: string[][] };
let task: Task = { title: "", rows: [] };
const listeners = new Set<() => void>();
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
export function showQuestion(q: Lesson, mode: string, hasDraft: boolean) {
  const rows =
    mode === "predict"
      ? [
          ...(q.service ? [["Provided", String(q.service)]] : []),
          [
            "Predict",
            "Read the program below without running it. Work out what each print call displays.",
          ],
          [
            "Type",
            "Enter the exact output, not Python code. Keep spaces and capitalization. Use Shift + Enter between lines.",
          ],
        ]
      : q.brief;
  task = {
    title: q.title,
    rows: rows.map(([label, text]) => {
      if (label === "Debug" && !hasDraft)
        return [label, "Write a working solution for the requirements below."];
      if (label === "Debug" && ["recall", "sprint", "random"].includes(mode))
        return [
          label,
          "Start from scratch. Follow the requirements below without using a starter.",
        ];
      if (label === "Function" && text.startsWith("Define "))
        return [
          label,
          text +
            " Keep the function name. Choose your own local variable names.",
        ];
      return [label, text];
    }),
  };
  listeners.forEach((f) => f());
}
function instruction(label: string, text: string) {
  const start =
    label === "Test" && text.startsWith("Call ")
      ? 5
      : label === "Function" && text.startsWith("Define ")
        ? 7
        : 0;
  const end =
    start === 5 ? text.lastIndexOf(" and print") : text.indexOf(").") + 1;
  if (!start || end <= start) return text;
  return (
    <>
      {text.slice(0, start)}
      <code>{text.slice(start, end)}</code>
      {text.slice(end)}
    </>
  );
}
export function Question() {
  const { title, rows } = useSyncExternalStore(subscribe, () => task);
  return (
    <>
      <h1 id="title">{title}</h1>
      <dl id="prompt">
        {rows.map(([label, text], i) => (
          <Fragment key={i}>
            <dt>{label}</dt>
            <dd>{instruction(label, text)}</dd>
          </Fragment>
        ))}
      </dl>
    </>
  );
}
