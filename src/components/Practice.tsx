import { Editor } from "./Editor";
import { Question } from "./Question";
export function Practice() {
  return (
    <main>
      <div id="practiceLevels" role="group" aria-label="Challenge difficulty" />
      <nav id="topics" className="split" aria-label="Practice">
        <div className="menu">
          <select aria-label="Choose a topic" id="topic"></select>
        </div>
        <div id="steps" aria-label="Exercises"></div>
        <button id="review">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2" />
          </svg>
          <span id="due"></span>
        </button>
      </nav>
      <div className="split" id="reviewBar" hidden>
        <strong id="reviewInfo"></strong>
        <button id="exitReview" className="plain">
          End review
        </button>
      </div>
      <section id="task">
        <div className="split" id="tasktop">
          <p id="conceptTitle"></p>
          <div id="combo" hidden>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              shapeRendering="crispEdges"
            >
              <g className="blaze">
                <path
                  fill="var(--fire)"
                  stroke="var(--rim)"
                  strokeWidth="1.4"
                  d="M10 3h3v3h3v4h2V8h2v5h2v6h-3v3H5v-3H2v-6h2V9h2v4h2V9h2z"
                />
                <path
                  fill="var(--heat)"
                  d="M11 9h2v3h2v3h3v4h-2v2H8v-2H6v-4h3v-2h2z"
                />
                <path fill="#fffee6" d="M11 15h2v2h2v4H9v-3h2z" />
              </g>
              <path
                className="ember"
                fill="var(--fire)"
                d="M4 6h2v2H4zM17 3h2v2h-2z"
              />
            </svg>
            <span id="comboNum"></span>
            <b id="mult"></b>
          </div>
        </div>
        <small id="coinPreview" hidden />
        <Question />
      </section>
      <Editor />
      <div id="flash" role="status"></div>
      <section id="result" hidden role="alert">
        <strong id="verdict">Try again</strong>
        <p id="reason"></p>
        <div className="compare">
          <div>
            Expected<pre id="goal"></pre>
          </div>
          <div>
            Your output<pre id="actual"></pre>
          </div>
        </div>
        <p id="fix"></p>
      </section>
      <section id="last" hidden>
        <div className="split" id="lastHead">
          <strong id="lastTitle"></strong>
          <div className="row">
            <button className="plain" id="expand">
              View notes
            </button>
            <button className="plain" id="repeatLast">
              Repeat last
            </button>
            <button className="plain" id="variation">
              Try variation
            </button>
          </div>
        </div>
        <p id="why"></p>
      </section>
      <section id="finish" hidden>
        <h2 id="finishTitle"></h2>
        <p id="finishText"></p>
        <div className="row">
          <button id="again">Repeat topic</button>
          <button id="summary">Review notes</button>
        </div>
      </section>
      <div className="bottom split">
        <button id="prev">← Previous</button>
        <div className="row">
          <button className="plain" id="notes">
            Exercise notes
          </button>
          <button className="plain" id="recap">
            Topic recap
          </button>
        </div>
        <button id="next">Next exercise →</button>
      </div>
      <footer className="help row">
        <span id="stats"></span>
        <span id="save"></span>
        <span id="status" role="status">
          Loading Python…
        </span>
        <button id="help" className="plain">
          How to practice
        </button>
      </footer>
      <div
        id="announce"
        className="sr"
        aria-live="polite"
        aria-atomic="true"
      ></div>
    </main>
  );
}
