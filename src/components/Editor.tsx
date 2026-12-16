export function Editor() {
  return (
    <section id="workspace">
      <div className="card" id="guide">
        <div className="tab split">
          <strong>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1V20" />
            </svg>
            <span id="guideLabel">Reference answer</span>
          </strong>
          <button className="plain" id="reference">
            Hide answer
          </button>
        </div>
        <div className="edit" id="answerArea">
          <div id="numbers" aria-hidden="true"></div>
          <pre id="sample"></pre>
        </div>
        <div className="pad" id="output">
          <details id="outputDetail">
            <summary>Expected output</summary>
            <pre id="expected"></pre>
          </details>
        </div>
      </div>
      <div className="card editor">
        <div className="tab split">
          <strong>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16" />
            </svg>
            <span id="editorLabel">Your code</span>
          </strong>
          <div className="row">
            <button className="plain" id="clear">
              Clear
            </button>
            <button className="plain" id="retry" hidden>
              Practice again
            </button>
          </div>
        </div>
        <div className="edit" id="inputBox">
          <canvas aria-hidden="true" id="fxCanvas"></canvas>
          <div className="gutter" aria-hidden="true"></div>
          <div id="typing">
            <pre aria-hidden="true" id="paint"></pre>
            <textarea
              id="editor"
              maxLength={20000}
              aria-label="Your Python code"
              aria-describedby="keys"
              placeholder="Type your Python here…"
              spellCheck="false"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              wrap="off"
            ></textarea>
          </div>
        </div>
        <div className="bar split">
          <div id="keys"></div>
          <span id="secret" hidden>
            +10 XP · Hidden
          </span>
          <button disabled id="run">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M5 4v16l14-8z" />
            </svg>
            <span id="runText">Run &amp; check</span>
          </button>
        </div>
      </div>
    </section>
  );
}
