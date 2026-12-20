import { useEffect, useRef, useState } from "react";
import { Example } from "./Example";
import { Speaker } from "./Speaker";
import type { Player } from "./Courses";
import type { Memory } from "./coach";
import { respond } from "./dialogue";
import { question, type Draft } from "./profile";
import { promptFor, type Mood, type Turn } from "./conversation";
import { Composer } from "./Composer";
type Props = {
  state: Player;
  draft: Draft;
  change: (d: Draft) => void;
  edit?: Turn;
  done: () => void;
  game: { mascot: string; scenery: boolean };
  sound: (s: string) => void;
};
export function Chat({ state, draft, change, edit, done, game, sound }: Props) {
  const [{ mascot: name, scenery: animate }, refreshSettings] = useState(
    () => ({ mascot: game.mascot, scenery: game.scenery }),
  );
  useEffect(() => {
    const modal = document.getElementById("modal");
    function refresh() {
      refreshSettings({ mascot: game.mascot, scenery: game.scenery });
    }
    modal?.addEventListener("close", refresh);
    return () => modal?.removeEventListener("close", refresh);
  }, [game]);
  const [editing, setEditing] = useState(edit);
  const field = editing ?? question(draft);
  const [input, set] = useState("");
  const [ai, enable] = useState(false);
  const [pending, wait] = useState(false);
  const [code, setCode] = useState<string>();
  const memory = useRef<Memory>({});
  const [reply, say] = useState({
    text: edit
      ? promptFor(draft, edit)
      : state.plan
        ? "Welcome back! What would you like to work on today?"
        : "",
    mood: "wave" as Mood,
    id: 0,
  });
  const live = useRef(true);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  function speak(text: string, mood: Mood) {
    say((r) => ({ text, mood, id: r.id + 1 }));
    if (mood === "think") sound("byte-think");
  }
  async function send() {
    if (!input.trim() || pending || input.length > 400) return;
    const text = input.trim();
    set("");
    setCode(undefined);
    wait(true);
    speak("…", "think");
    const [answer] = await Promise.all([
      respond(text, draft, state, ai, memory.current, editing).catch(() => ({
        message: "I lost that reply. Could you try again?",
        mood: "curious" as const,
        next: undefined,
        memory: memory.current,
      })),
      new Promise((resolve) =>
        setTimeout(
          resolve,
          animate && !matchMedia("(prefers-reduced-motion: reduce)").matches
            ? 740
            : 180,
        ),
      ),
    ]);
    if (!live.current) return;
    wait(false);
    memory.current = answer.memory ?? {};
    setCode("code" in answer ? answer.code : undefined);
    if (answer.next) {
      setEditing(undefined);
      change(answer.next);
    }
    speak(answer.message, answer.mood);

    if (!document.querySelector("dialog[open]"))
      requestAnimationFrame(() => box.current?.focus({ preventScroll: true }));
  }
  return (
    <div className="conversation">
      <Speaker reply={reply} name={name} animate={animate} sound={sound} />
      {code && <Example code={code} topic={memory.current.topic} />}
      <Composer
        box={box}
        name={name}
        field={field}
        input={input}
        set={set}
        pending={pending}
        send={send}
        ai={ai}
        enable={enable}
      />
      {!field && draft !== state.plan && (
        <button className="go reviewPlan" disabled={pending} onClick={done}>
          Review my plan <span className="forwardArrow">→</span>
        </button>
      )}
    </div>
  );
}
