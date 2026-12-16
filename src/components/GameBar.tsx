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
            <svg id="bolt" viewBox="0 0 10 10">
              <path
                fill="#ee902f"
                d="M2 0h6v1h1v1h1v6H9v1H8v1H2V9H1V8H0V2h1V1h1z"
              />
              <path fill="#ffcf47" d="M2 1h6v1h1v5H8v1H2V7H1V2h1z" />
              <path fill="#fff8b0" d="M2 1h5v1H3v1H2v3H1V2h1z" />
              <path fill="#c17718" d="M4 3h2v4H4z" />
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
