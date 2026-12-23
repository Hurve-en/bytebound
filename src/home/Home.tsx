import { Shop } from "./Shop";
import { useRef, useState, useSyncExternalStore } from "react";
import type { HomeGame } from "./session";
import "./home.css";

export function CottageIcon() {
  return (
    <svg
      aria-hidden="true"
      className="cottageIcon"
      viewBox="0 0 18 18"
      shapeRendering="crispEdges"
    >
      <path
        fill="#101932"
        d="M1 8h2V6h2V4h2V2h4v2h2V2h3v6h2v3h-2v6H2v-6H0V8z"
      />
      <path fill="#ffc970" d="M3 10h12v6H3zM14 3h1v4h-1z" />
      <path fill="#39c796" d="M1 9h2V7h2V5h2V4h4v1h2v2h2v2h2v1H1z" />
      <path fill="#97ffdb" d="M1 9h2V7h2V5h2V3h4v1H8v2H6v2H4v2H1z" />
      <path fill="#41273e" d="M7 11h4v5H7zM4 11h2v2H4zM12 11h2v2h-2z" />
      <path fill="#fff4be" d="M8 6h2v2H8zM4 11h2v1H4zM12 11h2v1h-2z" />
    </svg>
  );
}

export function Home({ game }: { game: HomeGame }) {
  const s = useSyncExternalStore(game.subscribe, game.snapshot);
  const inside = s.place === "inside";
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLButtonElement>(null);
  if (s.shopping) return <Shop game={game} />;
  function close() {
    setOpen(false);
    list.current?.focus();
  }
  return (
    <div
      className="cottageShell"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
    >
      <div className="cottageBar">
        <h2 id="homeTitle">
          <CottageIcon />
          {s.place === "nook"
            ? "Reading nook"
            : inside
              ? s.mascot + "’s Cottage"
              : "Moonlit Garden"}
        </h2>
        <div className="cottageTools">
          <div role="group" aria-label="Room palette">
            {["Honey", "Mint", "Lilac"].map((name, i) => (
              <button
                type="button"
                key={name}
                title={name}
                aria-label={name + " palette"}
                aria-pressed={s.palette === i}
                onClick={() => game.setPalette(i)}
              >
                <i />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="shopEntry"
            onClick={() => {
              setOpen(false);
              game.openShop();
            }}
          >
            Shop
          </button>
          <button
            type="button"
            title="Ambience"
            aria-label="Ambience"
            aria-pressed={s.ambience}
            onClick={() => game.sound()}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 9h4l5-4v14l-5-4H3Z" />
              <path
                d={
                  s.ambience
                    ? "M16 8q4 4 0 8m3-11q7 7 0 14"
                    : "M16 9l6 6m0-6-6 6"
                }
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              game.travel();
            }}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 21h18M6 21V3h12v18M10 12h1" />
            </svg>
            {inside ? "Outside" : "Inside"}
          </button>
        </div>
        <button
          type="button"
          className="cottageExit"
          onClick={() => game.exit()}
        >
          Resume coding <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className="cottageField">
        <canvas
          id="homeWorld"
          width={192}
          height={160}
          tabIndex={0}
          aria-label={
            s.place === "nook"
              ? "Reading nook floor"
              : inside
                ? "Cottage floor"
                : "Garden path"
          }
          aria-describedby="homeHelp"
          ref={game.attach}
        />
        {open && (
          <div className="cottageMenu" id="homeItems">
            <div>
              <strong>{s.place !== "outside" ? "Furniture" : "Places"}</strong>
              <button
                type="button"
                onClick={close}
                aria-label="Close list"
                autoFocus
              >
                ×
              </button>
            </div>
            {s.items.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => {
                  close();
                  game.visit(item.id);
                }}
              >
                <span>{item.name}</span>
                <b>{item.verb}</b>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="cottageFoot">
        <div role="status">{s.message}</div>
        <div id="homeHelp">
          <kbd>WASD</kbd> or arrows to walk. <br /> Tap to move or interact.
        </div>
        <button
          type="button"
          className="cottageAction"
          onClick={() => game.interact()}
          disabled={!s.action}
        >
          <kbd>E</kbd>
          {s.action || "Move closer"}
          {s.target && <span>· {s.target}</span>}
        </button>
        <button
          type="button"
          ref={list}
          aria-expanded={open}
          aria-controls={open ? "homeItems" : undefined}
          onClick={() => setOpen(!open)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 6h2m3 0h13M3 12h2m3 0h13M3 18h2m3 0h13" />
          </svg>
          {s.place !== "outside" ? "Furniture" : "Places"}
        </button>
      </div>
    </div>
  );
}
