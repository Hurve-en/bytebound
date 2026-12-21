import { tiers, type Track } from "./challenges";
import type { Lesson } from "./content";
import type { Labs } from "./state";
import "./challenges.css";

type Props = {
  language: Track;
  labs: Labs;
  list: Lesson[];
  index: number;
  tier: string;
  choose: (tier: string) => void;
  home: () => void;
  select: (i: number) => void;
};
export function ChallengeNav({
  language,
  labs,
  list,
  index,
  tier,
  choose,
  home,
  select,
}: Props) {
  const topic = list[index].topic;
  const groups = new Map<string | undefined, number[]>();
  list.forEach((lesson, i) => {
    const indices = groups.get(lesson.topic) ?? [];
    indices.push(i);
    groups.set(lesson.topic, indices);
  });
  const matches = (i: number) => tier === "All" || list[i].difficulty === tier;
  const pending = (i: number) => !labs.done[list[i].id];
  const topics = [...groups].filter(([, indices]) => indices.some(matches));
  const current = groups.get(topic)!;
  const visible = current
    .map((i, k) => ({ i, q: list[i], number: k + 1 }))
    .filter(({ i }) => matches(i));
  function switchTopic(name: string) {
    const choices = groups.get(name)!.filter(matches);
    select(choices.find(pending) ?? choices[0]);
  }
  return (
    <>
      <div className="labTopics">
        <button onClick={home}>{language} ▾</button>
        <div className="tierPicker" role="group" aria-label="Difficulty">
          {["All", ...tiers].map((level, i) => (
            <button
              key={level}
              aria-pressed={level === tier}
              onClick={() => choose(level)}
            >
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className="tierMark"
                  data-tier={level}
                />
              )}
              {level}
            </button>
          ))}
        </div>
        <strong>
          {list.filter((q) => labs.done[q.id]).length} / {list.length} complete
        </strong>
      </div>
      {topic && (
        <div className="labTopicPicker">
          <label className="labSelect">
            <select
              aria-label="Choose a topic"
              value={topic}
              onChange={(e) => switchTopic(e.target.value)}
            >
              {topics.map(([name, ids]) => (
                <option key={name} value={name}>
                  {name} · {ids.length - ids.filter(pending).length}/
                  {ids.length}
                </option>
              ))}
            </select>
          </label>
          <span>
            {topics.length} {topics.length === 1 ? "topic" : "topics"} ·{" "}
            {visible.filter(({ i }) => !pending(i)).length}/{visible.length}{" "}
            solved {tier === "All" ? "in this topic" : "at this level"}
          </span>
        </div>
      )}
      <label className="mobileProblem labSelect">
        <select
          aria-label="Choose a problem"
          value={index}
          onChange={(e) => select(Number(e.target.value))}
        >
          {visible.map(({ q, i, number }) => (
            <option key={q.id} value={i}>
              {number}. {q.title}
              {labs.done[q.id] ? " ✓" : ""}
            </option>
          ))}
        </select>
      </label>
      <div className="labSteps" role="group" aria-label="Exercises">
        {visible.map(({ q, i, number }) => (
          <button
            key={q.id}
            aria-label={q.title}
            title={q.title + " · " + q.difficulty}
            aria-current={i === index ? "step" : undefined}
            data-done={!!labs.done[q.id]}
            onClick={() => select(i)}
          >
            {number}
          </button>
        ))}
      </div>
    </>
  );
}
