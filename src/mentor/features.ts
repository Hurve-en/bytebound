export function features(text: string) {
  const words =
    text
      .toLowerCase()
      .replace(/\bgonna\b/g, "going to")
      .replace(/\b(?:achieve|accomplish|attain)\b/g, "reach")
      .replace(/\bgoals\b/g, "goal")
      .replace(/\b(?:really|actually|honestly|truly)\b/g, "")
      .match(/[a-z0-9]+/g) ?? [];
  return [
    ...new Set([
      ...words,
      ...words.slice(1).map((word, i) => words[i] + " " + word),
    ]),
  ];
}
