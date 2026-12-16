export function Header() {
  return (
    <header>
      <div className="wrap row">
        <div className="brand">
          <span className="logo">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 6l6 6-6 6M13 18h7" />
            </svg>
          </span>
          <svg
            className="logotype"
            viewBox="0 0 53 7"
            aria-label="Bytebound"
            role="img"
          >
            <path d="M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM0 1h1v1h-1zM4 1h1v1h-1zM0 2h1v1h-1zM4 2h1v1h-1zM0 3h1v1h-1zM1 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM0 4h1v1h-1zM4 4h1v1h-1zM0 5h1v1h-1zM4 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM6 0h1v1h-1zM10 0h1v1h-1zM6 1h1v1h-1zM10 1h1v1h-1zM7 2h1v1h-1zM9 2h1v1h-1zM8 3h1v1h-1zM8 4h1v1h-1zM8 5h1v1h-1zM8 6h1v1h-1zM12 0h1v1h-1zM13 0h1v1h-1zM14 0h1v1h-1zM15 0h1v1h-1zM16 0h1v1h-1zM14 1h1v1h-1zM14 2h1v1h-1zM14 3h1v1h-1zM14 4h1v1h-1zM14 5h1v1h-1zM14 6h1v1h-1zM18 0h1v1h-1zM19 0h1v1h-1zM20 0h1v1h-1zM21 0h1v1h-1zM22 0h1v1h-1zM18 1h1v1h-1zM18 2h1v1h-1zM18 3h1v1h-1zM19 3h1v1h-1zM20 3h1v1h-1zM21 3h1v1h-1zM18 4h1v1h-1zM18 5h1v1h-1zM18 6h1v1h-1zM19 6h1v1h-1zM20 6h1v1h-1zM21 6h1v1h-1zM22 6h1v1h-1zM24 0h1v1h-1zM25 0h1v1h-1zM26 0h1v1h-1zM27 0h1v1h-1zM24 1h1v1h-1zM28 1h1v1h-1zM24 2h1v1h-1zM28 2h1v1h-1zM24 3h1v1h-1zM25 3h1v1h-1zM26 3h1v1h-1zM27 3h1v1h-1zM24 4h1v1h-1zM28 4h1v1h-1zM24 5h1v1h-1zM28 5h1v1h-1zM24 6h1v1h-1zM25 6h1v1h-1zM26 6h1v1h-1zM27 6h1v1h-1zM31 0h1v1h-1zM32 0h1v1h-1zM33 0h1v1h-1zM30 1h1v1h-1zM34 1h1v1h-1zM30 2h1v1h-1zM34 2h1v1h-1zM30 3h1v1h-1zM34 3h1v1h-1zM30 4h1v1h-1zM34 4h1v1h-1zM30 5h1v1h-1zM34 5h1v1h-1zM31 6h1v1h-1zM32 6h1v1h-1zM33 6h1v1h-1zM36 0h1v1h-1zM40 0h1v1h-1zM36 1h1v1h-1zM40 1h1v1h-1zM36 2h1v1h-1zM40 2h1v1h-1zM36 3h1v1h-1zM40 3h1v1h-1zM36 4h1v1h-1zM40 4h1v1h-1zM36 5h1v1h-1zM40 5h1v1h-1zM37 6h1v1h-1zM38 6h1v1h-1zM39 6h1v1h-1zM42 0h1v1h-1zM46 0h1v1h-1zM42 1h1v1h-1zM43 1h1v1h-1zM46 1h1v1h-1zM42 2h1v1h-1zM43 2h1v1h-1zM46 2h1v1h-1zM42 3h1v1h-1zM44 3h1v1h-1zM46 3h1v1h-1zM42 4h1v1h-1zM45 4h1v1h-1zM46 4h1v1h-1zM42 5h1v1h-1zM45 5h1v1h-1zM46 5h1v1h-1zM42 6h1v1h-1zM46 6h1v1h-1zM48 0h1v1h-1zM49 0h1v1h-1zM50 0h1v1h-1zM51 0h1v1h-1zM48 1h1v1h-1zM52 1h1v1h-1zM48 2h1v1h-1zM52 2h1v1h-1zM48 3h1v1h-1zM52 3h1v1h-1zM48 4h1v1h-1zM52 4h1v1h-1zM48 5h1v1h-1zM52 5h1v1h-1zM48 6h1v1h-1zM49 6h1v1h-1zM50 6h1v1h-1zM51 6h1v1h-1z" />
          </svg>
        </div>
        <nav id="tracks" className="row" aria-label="Learning track">
          <button id="python">Python</button>
          <button id="api">API Engineering</button>
        </nav>
        <div className="row" id="account">
          <div>
            <span id="total"></span>
            <progress
              max={160}
              value={0}
              aria-label="Track completion"
            ></progress>
          </div>
          <button id="mute" aria-label="Mute sounds">
            <svg viewBox="0 0 24 24">
              <path d="M3 9h4l5-4v14l-5-4H3Z" />
              <path id="loud" d="M16 8q4 4 0 8m3-11q7 7 0 14" />
              <path id="muted" d="m16 9 6 6m0-6-6 6" />
            </svg>
          </button>
          <button
            id="settings"
            aria-label="Settings and progress backup"
            title="Settings and progress backup"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 7h4m4 0h10M3 17h10m4 0h4" />
              <circle cx="9" cy="7" r="2" />
              <circle cx="15" cy="17" r="2" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
