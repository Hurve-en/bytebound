export function Dialog() {
  return (
    <dialog id="modal" aria-labelledby="modalTitle">
      <div className="split">
        <h2 id="modalTitle"></h2>
        <button id="close" className="plain">
          Close ×
        </button>
      </div>
      <div className="body" id="body"></div>
    </dialog>
  );
}
