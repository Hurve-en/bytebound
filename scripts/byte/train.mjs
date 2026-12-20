import { writeFileSync, readFileSync } from "node:fs";
import { features } from "../../src/mentor/features.ts";
import labels from "./goals.json" with { type: "json" };
const rows = Object.entries(labels).flatMap(([label, questions]) =>
  questions.map((q) => ({
    tokens: features(q),
    target: Number(label === "fit"),
  })),
);
const weights = new Map();
for (let epoch = 0; epoch < 250; epoch++) {
  const gradient = new Map();
  for (const { tokens, target } of rows) {
    const score = tokens.reduce((v, f) => v + (weights.get(f) ?? 0), 0);
    const error = target - 1 / (1 + Math.exp(-score));
    for (const f of tokens) gradient.set(f, (gradient.get(f) ?? 0) + error);
  }
  for (const [f, g] of gradient)
    weights.set(f, (weights.get(f) ?? 0) * 0.994 + g / rows.length);
}
const model = Object.fromEntries(
  [...weights].map(([f, w]) => [f, Number(w.toFixed(5))]),
);
const file = new URL("../../src/mentor/goalWeights.json", import.meta.url);
const result = JSON.stringify(model, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(file, "utf8") !== result)
    throw Error("Run npm run train:byte after updating the examples");
} else writeFileSync(file, result);
console.log(
  "Byte goal-fit classifier · " +
    rows.length +
    " examples · " +
    weights.size +
    " features",
);
