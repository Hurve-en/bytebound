import { useLayoutEffect, type RefObject } from "react";
import { store } from "../storage/progress";
import type { Turn } from "./conversation";
type Props = {
  box: RefObject<HTMLTextAreaElement | null>;
  name: string;
  field?: Turn;
  input: string;
  set: (value: string) => void;
  pending: boolean;
  send: () => Promise<void>;
  ai: boolean;
  enable: (value: boolean) => void;
};
export function Composer({
  box,
  name,
  field,
  input,
  set,
  pending,
  send,
  ai,
  enable,
}: Props) {
  useLayoutEffect(() => {
    const field = box.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = field.scrollHeight + "px";
  }, [box, input]);
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <textarea
          ref={box}
          rows={1}
          title="Enter to send · Shift + Enter for a new line"
          onKeyDown={(event) => {
            if (
              event.key !== "Enter" ||
              event.shiftKey ||
              event.nativeEvent.isComposing ||
              event.keyCode === 229
            )
              return;
            event.preventDefault();
            if (!pending && !event.repeat)
              event.currentTarget.form?.requestSubmit();
          }}
          aria-label="Message Byte"
          placeholder={
            !field
              ? "Ask " + name + " about your plan or code…"
              : field === "goals"
                ? "Tell " + name + " your study goal…"
                : "Reply to " + name + "…"
          }
          maxLength={400}
          value={input}
          readOnly={pending}
          onChange={(e) => set(e.target.value)}
        />
        <button
          className="go"
          disabled={!input.trim() || pending}
          aria-label="Send reply"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M12 20V4M5 11l7-7 7 7" />
          </svg>
        </button>
      </form>
      {store.player && (
        <details className="aiMode">
          <summary>{ai ? "AI on" : "AI options"}</summary>
          <label className="consent">
            <input
              type="checkbox"
              checked={ai}
              disabled={pending}
              onChange={(e) => enable(e.target.checked)}
            />
            Use AI for planning and coding questions. Send the current reply to
            Supabase and, if enabled, OpenAI. Keep private details out.
          </label>
        </details>
      )}
    </>
  );
}
