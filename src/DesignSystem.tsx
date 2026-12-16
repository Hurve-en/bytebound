import { useLayoutEffect, useState } from "react";
import { Brand, Byte, Sky } from "./components/PixelArt";
import css from "./DesignSystem.module.css";

const tokens = {
  ink: "Outlines",
  panel: "Code editor",
  raised: "Editor toolbar",
  muted: "Secondary text",
  mint: "Primary action",
  gold: "XP rewards",
  teal: "Link text",
  line: "Dividers",
};
const sections = ["Colors", "Typography", "Spacing", "Controls", "Motion"];
function SectionTitle({ name }: { name: string }) {
  return (
    <h2 id={name.toLowerCase()}>
      <span>0{sections.indexOf(name) + 1}</span>
      {name}
    </h2>
  );
}
export default function DesignSystem() {
  const [dark, setDark] = useState(false);
  const [palette, setPalette] = useState<Record<string, string>>({});
  const [status, announce] = useState("");
  const [step, setStep] = useState(0);
  const [still, pause] = useState(false);
  useLayoutEffect(() => {
    document.title = "Design system · Bytebound";
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    const style = getComputedStyle(document.documentElement);
    setPalette(
      Object.fromEntries(
        Object.keys(tokens).map((k) => [
          k,
          style
            .getPropertyValue("--" + k)
            .trim()
            .toUpperCase(),
        ]),
      ),
    );
  }, [dark]);
  async function copy(k: string) {
    const value = palette[k];
    try {
      await navigator.clipboard.writeText(value);
      announce("Copied " + value);
    } catch {
      announce("Copy manually: " + value);
    }
  }
  return (
    <div className={css.page} data-still={still}>
      <header>
        <div className={css.bar}>
          <a href="/" aria-label="Bytebound home">
            <Brand />
          </a>
          <a className={css.back} href="/">
            ← Back to game
          </a>
          <button
            aria-pressed={dark}
            onClick={() => {
              setDark(!dark);
              announce("");
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M20 15A9 9 0 019 4a9 9 0 1011 11Z" />
            </svg>
            Dark mode
          </button>
        </div>
      </header>
      <div id="deck" className={still ? "still" : ""}>
        <Sky />
        <div className={css.hero}>
          <h1>Design system</h1>
          <Byte />
        </div>
      </div>
      <nav aria-label="Design system sections">
        <div>
          {sections.map((s) => (
            <a href={"#" + s.toLowerCase()} key={s}>
              {s}
            </a>
          ))}
        </div>
      </nav>
      <main>
        <SectionTitle name="Colors" />
        <p>
          Select a swatch to copy its hex value.{" "}
          <strong role="status">{status}</strong>
        </p>
        <div className={css.palette}>
          {Object.entries(tokens).map(([k, label]) => (
            <button
              key={k}
              onClick={() => copy(k)}
              aria-label={"Copy --" + k + " " + palette[k] + " for " + label}
            >
              <span style={{ background: "var(--" + k + ")" }} />
              <b>
                --{k}
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M8 8h13v13H8zM15 5V2H2v13h3" />
                </svg>
              </b>
              <code>{palette[k]}</code>
              <small>{label}</small>
            </button>
          ))}
        </div>
        <SectionTitle name="Typography" />
        <div className={css.sheet}>
          <div>
            <b>Heading</b>
            <strong className={css.heading}>Variables &amp; types</strong>
            <code>System · 24 / 700</code>
          </div>
          <div>
            <b>Instruction</b>
            <span>Print your name on one line.</span>
            <code>System · 15 / 400</code>
          </div>
          <div>
            <b>Code</b>
            <code>print("Hello, Byte!")</code>
            <code>--mono · 15 / 400</code>
          </div>
        </div>
        <SectionTitle name="Spacing" />
        <p>
          Use short gaps for related controls and larger gaps between groups.
        </p>
        <div className={css.scale}>
          {[4, 8, 12, 16, 24, 32].map((n) => (
            <code key={n}>
              <i style={{ height: n }} />
              {n}px
            </code>
          ))}
        </div>
        <SectionTitle name="Controls" />
        <p>Try both outcomes. The demo leaves your game progress untouched.</p>
        <div className={css.demo}>
          <div>
            <button className={css.action} onClick={() => setStep(1)}>
              Correct answer
            </button>
            <button onClick={() => setStep(2)}>Wrong answer</button>
            <button disabled={!step} onClick={() => setStep(0)}>
              Reset
            </button>
          </div>
          <output>
            {step === 1 ? (
              <>
                <b>✓ Correct!</b> +20 XP
              </>
            ) : step === 2 ? (
              "Try again. Check the spelling of your variable."
            ) : (
              "Ready to check"
            )}
          </output>
        </div>
        <SectionTitle name="Motion" />
        <p>
          Keep keyboard focus visible. Pair color with words and let players
          pause decorative movement. Reduced motion takes priority.
        </p>
        <div className={css.motion}>
          <button aria-pressed={still} onClick={() => pause(!still)}>
            Pause motion
          </button>
          <img
            src="/byte.svg"
            width="44"
            height="44"
            alt="Byte, the game mascot"
          />
        </div>
        <footer>
          <a href="/">← Back to game</a>
          <a href="#deck">Back to top ↑</a>
        </footer>
      </main>
    </div>
  );
}
