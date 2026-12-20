import { useEffect, useState } from "react";
import { Byte } from "../components/PixelArt";
import type { Mood } from "./conversation";
import "./speaker.css";

type Props = {
  reply: { text: string; mood: Mood; id: number };
  animate: boolean;
  name: string;
  sound: (kind: string) => void;
};

// Keep each sentence in the accessibility tree and reserve its full layout.
// Only opacity changes during delivery, so the composer stays in place.
function cadence(text: string) {
  let elapsed = 0;
  const words = text.split(/\s+/).map((word) => {
    const delay = elapsed;
    const pause = /[.!?…]$/.test(word) ? 240 : /[,;:]$/.test(word) ? 120 : 0;
    elapsed += Math.min(235, 95 + word.length * 14) + pause;
    return { word, delay };
  });
  return { words, elapsed };
}

export function Speaker({ reply, animate, name, sound }: Props) {
  const { mood, id } = reply;
  const text = reply.text || "Hi, I’m " + name + "!";
  const { words, elapsed } = cadence(text);
  const [finished, finish] = useState<number>();
  const [reduced, reduce] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => reduce(motion.matches);
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);
  const speaking = animate && !reduced && mood !== "think" && finished !== id;
  useEffect(() => {
    if (!speaking) {
      finish(id);
      return;
    }
    const timer = window.setTimeout(() => finish(id), elapsed);
    return () => window.clearTimeout(timer);
  }, [id, elapsed, speaking]);

  useEffect(() => {
    if (id && mood !== "think" && !document.hidden) sound("byte-" + mood);
  }, [id, mood, sound]);
  function syllable(index: number) {
    if (
      !id ||
      !speaking ||
      document.hidden ||
      index < 2 ||
      index > 24 ||
      document.querySelector("dialog[open]")
    )
      return;
    if (index === 2 || index % 5 === 0) sound("byte-voice-" + (index % 3));
  }
  return (
    <>
      <div
        className="hero"
        key={id}
        data-animate={animate}
        data-mood={mood}
        data-speaking={speaking}
      >
        <i aria-hidden="true">✦</i>
        <Byte guide name={name} />
        <i aria-hidden="true">✦</i>
      </div>
      <div className="speech" aria-live="polite" aria-atomic="true">
        <span key={id}>
          {words.map(({ word, delay }, index) => (
            <span
              key={index}
              className="spokenWord"
              onAnimationStart={(event) => {
                if (event.animationName === "byteSpeak") syllable(index);
              }}
              style={{ animationDelay: delay + "ms" }}
            >
              {index ? " " : ""}
              {word}
            </span>
          ))}
          {speaking && words.length > 3 && (
            <button
              type="button"
              className="finishSpeech"
              aria-label="Show full reply"
              title="Show full reply"
              onClick={() => finish(id)}
            >
              <svg aria-hidden="true" viewBox="0 0 20 16">
                <path d="M3.5 3l5 5-5 5M11.5 3l5 5-5 5" />
              </svg>
            </button>
          )}
        </span>
      </div>
    </>
  );
}
