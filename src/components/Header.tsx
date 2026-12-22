import { CottageIcon } from "../home/Home";
import { Brand } from "./PixelArt";
export function Header() {
  return (
    <header>
      <div className="wrap row">
        <button id="brandHome" className="plain" aria-label="Bytebound home">
          <Brand />
        </button>
        <nav id="tracks" className="row" aria-label="Main navigation">
          <button id="byteHome">Byte</button>
          <button id="courses" aria-haspopup="dialog" aria-controls="catalog">
            Courses{" "}
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <button id="myPlan">My Plan</button>
          <button
            type="button"
            id="welcomeHome"
            aria-label="Home"
            aria-haspopup="dialog"
            aria-controls="cottage"
          >
            <CottageIcon />
            Home
          </button>
        </nav>
        <div className="row" id="account">
          <div id="gameTotal">
            <span id="total"></span>
            <progress
              max={160}
              value={0}
              aria-label="Track completion"
            ></progress>
          </div>
          <div id="labTotal" />
          <button
            id="walletButton"
            aria-haspopup="dialog"
            aria-controls="walletDialog"
          >
            <svg className="walletMail" viewBox="0 0 18 16" aria-hidden="true">
              <path fill="#e58a31" d="M0 2h18v12H0z" />
              <path fill="#ffd256" d="M1 3h16v10H1z" />
              <path fill="#a75224" d="M1 3h16v2h-2v2h-3v2H6V7H3V5H1z" />
              <path
                fill="#fff2bd"
                d="M1 3h16v1h-2v1h-2v1h-2v1H7V6H5V5H3V4H1z"
              />
              <path fill="#ff6059" d="M7 7h4v4H7z" />
              <path fill="#ffbca5" d="M7 7h2v2H7z" />
            </svg>
            <span id="walletCount" />
          </button>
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
