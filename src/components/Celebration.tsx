export function Celebration() {
  return (
    <aside id="celebration" hidden aria-label="Daily streak">
      <div className="streakCard">
        <button
          id="streakSkip"
          aria-label="Dismiss streak celebration"
          className="plain"
        >
          ×
        </button>
        <div id="streakKicker">DAILY STREAK</div>
        <svg
          id="streakHero"
          aria-hidden="true"
          viewBox="0 0 100 76"
          shapeRendering="crispEdges"
        >
          <defs>
            <path
              id="pixelHeart"
              fill="#ff859b"
              d="M0 2h2V0h4v2h2V0h4v2h2v5h-2v2h-2v2H8v2H6v-2H4V9H2V7H0z"
            />
            <path
              id="glint"
              fill="#ffe579"
              d="M0 4h3V3h1V0h2v3h1v1h3v2H7v1H6v3H4V7H3V6H0z"
            />
          </defs>
          <g className="friends">
            <use href="#pixelHeart" x="5" y="7" />
            <use href="#pixelHeart" x="84" y="12" />
            <use href="#glint" x="6" y="39" />
            <use href="#glint" x="69" y="3" />
            <use href="#glint" x="84" y="51" />
            <path
              fill="#6bffe0"
              d="M15 59h4v4h-4zM91 36h3v3h-3zM32 5h3v3h-3z"
            />
          </g>
          <path fill="#091329" d="M27 71h46v3H27z" />
          <g className="streakBounce">
            <g className="buddy" stroke="#081729" strokeWidth="2">
              <path fill="#46bda9" d="M31 46h38v17h-3v7H56v-6H44v6H34v-7h-3z" />
              <path
                fill="#6ef6cb"
                d="M48 9h4v9h-4zM28 18h44v4h5v7h4v12h-4v7h-5v4H28v-4h-5v-7h-4V29h4v-7h5z"
              />
              <path fill="#ebfff8" d="M46 4h8v8h-8z" />
              <g stroke="none">
                <path fill="#36c0a3" d="M29 48h42v3H29z" />
                <path fill="#fff" d="M30 20h25v2H30z" />
                <path fill="#102b43" d="M30 25h40v20H30z" />
                <path
                  fill="#81ffdc"
                  d="M36 36v-5h2v-2h6v2h2v5h-3v-4h-4v4zM54 36v-5h2v-2h6v2h2v5h-3v-4h-4v4z"
                />
                <path fill="#ff91ac" d="M34 38h7v3h-7zM59 38h7v3h-7z" />
              </g>
            </g>
            <g className="sparkHug">
              <path
                fill="#ff642f"
                stroke="#6f271a"
                strokeWidth="2"
                d="M47 36h4v4h4v4h3v6h3v-4h2v7h3v10h-3v4h-4v3H41v-3h-4v-4h-3V53h3v-6h3v5h3v-5h4z"
              />
              <path
                fill="#ffb32b"
                d="M49 43h3v5h3v6h3v3h3v6h-3v4H42v-4h-3v-6h5v-4h3v-4h2z"
              />
              <path
                fill="#fff49d"
                d="M49 53h3v4h3v5h2v4h-3v2h-8v-2h-3v-5h3v-3h3z"
              />
            </g>
            <g
              className="buddy"
              stroke="#081729"
              strokeWidth="2"
              fill="#71ffd3"
            >
              <path
                className="leftHug"
                d="M29 51h7v3h5v9h-4v2h-8v-3h-3v-8h3z"
              />
              <path
                className="rightHug"
                d="M71 51h-7v3h-5v9h4v2h8v-3h3v-8h-3z"
              />
            </g>
          </g>
        </svg>
        <div id="promotionBadge" aria-hidden="true"></div>
        <strong id="streakDays"></strong>
        <div id="streakCheer"></div>
      </div>
    </aside>
  );
}
