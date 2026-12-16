export function GameBar() {
  return (
    <div id="deck">
      <svg
        aria-hidden="true"
        className="sky"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="tile-bands"
            x="-95"
            width="720"
            height="96"
            patternUnits="userSpaceOnUse"
            viewBox="0 0 240 32"
          >
            <path fill="#62bcf5" d="M0 0H240V32H0z" />
            <path fill="#82d3fa" d="M0 8H240V32H0z" />
            <path fill="#a7e7ff" d="M0 16H240V32H0z" />
          </pattern>
          <pattern
            id="tile-drift"
            x="-95"
            width="720"
            height="96"
            patternUnits="userSpaceOnUse"
            viewBox="0 0 240 32"
          >
            <g fill="#eafcff">
              <path d="M3 11v-2h3V7h5V5h3V3h9v2h3v3h5v1h4v2zM112 6V4h6V2h10v2h3v2zM185 13v-2h5V8h4V5h11v2h3v4h8v2zM74 9h9v2h-9zM71 10h3v1h-3z" />
              <path fill="#c3efff" d="M5 11h28v1H5zM187 13h27v1h-27z" />
            </g>
          </pattern>
          <pattern
            id="tile-range"
            x="-95"
            width="720"
            height="96"
            patternUnits="userSpaceOnUse"
            viewBox="0 0 240 32"
          >
            <path
              fill="#73b7ea"
              d="M0 19h8v2h6v2h12v-3h4v-3h4v-3h4v-2h4V9h9v3h3v3h3v2h4v3h4v3h9v-3h4v-2h5v-3h8v3h5v3h7v2h4v2h19v-3h5v-3h4v-3h3v-3h3v-3h3V7h3V4h8v3h3v3h3v3h3v3h3v3h5v3h5v2h6v-3h3v-2h5v-2h6v2h4v2h8v2h10v-3h6v-2h7v1h8v13H0z"
            />
            <path
              fill="#478adb"
              d="M51 12h3v3h3v2h4v3h4v3h9v7H44v-5h5v-6h2zM155 7h3v3h3v3h3v3h3v3h5v3h5v2h5v5h-32v-5h5v-4h-3v-6h3z"
            />
            <path
              fill="#edfcff"
              d="M38 12h4V9h9v3h3v3h-5v-2h-4v3h-4v-2h-3zM138 13h3v-3h3V7h3V4h8v3h3v3h3v3h-5v-2h-3v-2h-3v4h-4v-2h-3v3h-5z"
            />
          </pattern>
          <pattern
            id="tile-ridge"
            x="-95"
            width="720"
            height="96"
            patternUnits="userSpaceOnUse"
            viewBox="0 0 240 32"
          >
            <path
              fill="#258eb8"
              d="M0 27h7v-2h9v-3h8v-2h8v3h5v3h7v2h20v-2h14v-2h9v-2h12v2h5v4h12v-1h8v-2h13v-3h8v-2h9v3h6v2h7v3h19v-4h7v-2h10v-2h9v2h8v3h5v2h15v5H0z"
            />
            <path
              fill="#1a647e"
              d="M0 30h12v-2h7v-2h13v1h6v3h31v-1h16v-1h25v2h27v-2h26v2h8v-2h8v-3h5v-2h6v3h6v3h20v-3h13v4h11v2H0z"
            />
          </pattern>
          <pattern
            id="tile-glitter"
            x="-95"
            width="720"
            height="96"
            patternUnits="userSpaceOnUse"
            viewBox="0 0 240 32"
          >
            <defs>
              <g id="spark" fill="#fffcd4">
                <path d="M0 -2h1v2h2v1H1v2H0V1h-2V0h2z" />
              </g>
            </defs>
            <use href="#spark" x="10" y="17" />
            <use href="#spark" x="63" y="5" />
            <use href="#spark" x="176" y="6" />
            <use href="#spark" x="207" y="17" />
          </pattern>
          <pattern
            id="tile-land"
            x="-95"
            width="720"
            height="96"
            patternUnits="userSpaceOnUse"
            viewBox="0 0 240 32"
          >
            <defs>
              <g id="islet">
                <path fill="#153256" d="M0 0h26v5h-4v2h-4v2h-7V8H7V6H4V5H0z" />
                <path fill="#51de91" d="M1 1h24v2H1z" />
                <path fill="#b2fc7a" d="M1 1h24v1H1z" />
                <path fill="#885453" d="M2 3h22v1h-4v2h-3v2h-5V7H8V5H5V4H2z" />
                <path
                  fill="#d9985e"
                  d="M5 3h4v1H5zM10 4h2v1h-2zM14 6h2v1h-2zM17 3h3v1h-3z"
                />
              </g>
            </defs>
            <use href="#islet" x="105" y="15" />
            <use href="#islet" x="211" y="12" />
          </pattern>
          <pattern
            id="tile-coins"
            x="-95"
            width="720"
            height="96"
            patternUnits="userSpaceOnUse"
            viewBox="0 0 240 32"
          >
            <defs>
              <g id="gold">
                <path fill="#91532d" d="M0 0h4v1h1v5H4v1H0V6h-1V1h1z" />
                <path fill="#ffcb41" d="M0 1h4v5H0z" />
                <path fill="#fff9a8" d="M0 1h3v1H1v3H0z" />
                <path fill="#e38a24" d="M2 2h1v3H2z" />
              </g>
            </defs>
            <use href="#gold" x="222" y="3" />
            <use href="#gold" x="110" y="7" />
            <use href="#gold" x="121" y="7" />
          </pattern>
        </defs>
        <rect
          className="bands"
          width="100%"
          height="100%"
          fill="url(#tile-bands)"
        />
        <rect
          className="drift"
          width="100%"
          height="100%"
          fill="url(#tile-drift)"
        />
        <rect
          className="range"
          width="100%"
          height="100%"
          fill="url(#tile-range)"
        />
        <rect
          className="ridge"
          width="100%"
          height="100%"
          fill="url(#tile-ridge)"
        />
        <rect
          className="glitter"
          width="100%"
          height="100%"
          fill="url(#tile-glitter)"
        />
        <g className="islands">
          <rect
            className="land"
            width="100%"
            height="100%"
            fill="url(#tile-land)"
          />
          <rect
            className="coins"
            width="100%"
            height="100%"
            fill="url(#tile-coins)"
          />
        </g>
      </svg>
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
          <svg
            aria-label="Byte, your coding companion"
            role="img"
            viewBox="0 0 32 32"
            id="byte"
          >
            <path d="M15 3h2v6h-2zM6 8h20v2h3v13h-3v2H6v-2H3V10h3zM1 14h2v6H1zm28 0h2v6h-2zM8 25h5v3H8zm11 0h5v3h-5z" />
            <path className="shine" d="M14 1h4v4h-4zM7 9h14v1H7z" />
            <path className="visor" d="M6 23h20v2H6z" />
            <path className="face" d="M7 12h18v9H7z" />
            <path className="blink" d="M10 14h3v5h-3zm9 0h3v5h-3z" />
            <path
              className="happy"
              d="M9 16h1v-2h3v2h1v2h-2v-2h-1v2H9zm9 0h1v-2h3v2h1v2h-2v-2h-1v2h-2z"
            />
            <g className="hand">
              <path d="M28 16h2v-4h2v-2h2v5h-2v4h-4z" />
              <path fill="#fff" d="M32 10h2v2h-2z" />
            </g>
            <path
              className="raspberry"
              fill="#ff7897"
              d="M14 19h4v4h-1v1h-2v-1h-1z"
            />
            <path
              className="sleep"
              fill="#fff"
              d="M21 7h5v1h-1v1h-1v1h-1v1h3v1h-5v-1h1v-1h1V9h1V8h-3zM27 1h6v1h-1v1h-1v1h-1v1h-1v1h4v1h-6V6h1V5h1V4h1V3h1V2h-4z"
            />
            <path
              className="heart"
              fill="#ff668e"
              d="M2 3h3v1h2V3h3v1h1v3h-1v1H9v1H8v1H7v1H5v-1H4V9H3V8H2V7H1V4h1z"
            />
          </svg>
          <span id="praise"></span>
        </div>
      </div>
    </div>
  );
}
