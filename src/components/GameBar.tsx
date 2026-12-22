import { CottageIcon } from "../home/Home";
import { Sky, Byte } from "./PixelArt";
export function GameBar() {
  return (
    <div id="deck">
      <Sky />
      <div className="wrap row">
        <button
          id="modes"
          aria-label="Choose practice mode"
          title="Choose practice mode"
        >
          <span id="modeName">Learn</span>
          <svg viewBox="0 0 24 24">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <button
          id="profile"
          title="Profile and wardrobe"
          aria-label="Profile and wardrobe"
        >
          <span className="profileBadge">
            <canvas
              id="miniPlayer"
              width="30"
              height="24"
              aria-hidden="true"
            ></canvas>
            <b>Profile</b>
          </span>
          <span>
            <svg className="rankIcon" viewBox="0 0 24 24">
              <path d="M4 14l8-6 8 6M4 20l8-6 8 6M4 8l8-6 8 6" />
            </svg>
            <span id="level"></span>
            <span id="levelTrack">
              <span id="levelFill"></span>
            </span>
          </span>
          <span>
            <svg id="bolt" viewBox="0 0 12 14" aria-hidden="true">
              <path fill="#ed8d26" d="M5 0h6L8 5h4L2 14l2-6H0z" />
              <path fill="#ffd256" d="M5 0h5L6 6h4l-7 7 2-6H1z" />
              <path fill="#fff8b0" d="M5 0h2L3 6H2z" />
            </svg>
            <span id="xp"></span>
          </span>
          <span>
            <svg id="streakIcon" viewBox="0 0 11 12">
              <path
                fill="#ff7c45"
                d="M1 10V8H0V5h2v1h1V4h1V0h2v2h1v1h1v2h1V4h1v2h1v4h-1v1H8v1H3v-1H2v-1z"
              />
              <path fill="#ffe373" d="M3 11V8h1V7h1V5h1v2h1v1h1v3H7v1H4v-1z" />
            </svg>
            <span id="streak"></span>
          </span>
          <svg className="chartIcon" viewBox="0 0 24 24">
            <path d="M4 19V9m6 10V4m6 15v-7m5 7H2" />
          </svg>
        </button>
        <button
          type="button"
          id="enterHome"
          aria-label="Home"
          aria-haspopup="dialog"
          aria-controls="cottage"
        >
          <CottageIcon />
          Home
        </button>
        <button id="quests" aria-label="Daily quests">
          <svg viewBox="0 0 24 24">
            <path d="M7 4H4v17h16V4h-3M8 3h8v4H8zM8 14l3 3 5-6" />
          </svg>
          Quests<span id="questCount"></span>
        </button>
        <div id="prize">
          <Byte />
          <span id="praise"></span>
        </div>
      </div>
    </div>
  );
}
