import { useEffect, useRef, useState } from "react";
import { cropRect, initialView, MAX_ZOOM, moveView } from "./photoCrop";

const KEY_MOVES = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

// Asks which part of a photo to keep. `done` receives the rectangle, or null.
function CropPhoto({ file, size, number, total, done }) {
  const [view, setView] = useState(() => initialView(size));
  const [url, setUrl] = useState("");
  const dialogRef = useRef(null);
  const dragRef = useRef(null);
  const rect = cropRect(size, view);

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  useEffect(() => {
    const address = URL.createObjectURL(file);
    // Created here so that it is freed with the same effect
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(address);
    return () => URL.revokeObjectURL(address);
  }, [file]);

  // Dragging the picture moves the frame the opposite way
  function drag(event) {
    if (!dragRef.current) return;
    const scale = rect.width / event.currentTarget.clientWidth;
    const dx = (dragRef.current.x - event.clientX) * scale;
    const dy = (dragRef.current.y - event.clientY) * scale;
    dragRef.current = { x: event.clientX, y: event.clientY };
    setView((current) => moveView(size, current, dx, dy));
  }

  const stop = () => {
    dragRef.current = null;
  };

  function handleKey(event) {
    const move = KEY_MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    const step = rect.width / 20;
    setView((current) =>
      moveView(size, current, move[0] * step, move[1] * step),
    );
  }

  return (
    <dialog
      ref={dialogRef}
      className="admin-crop"
      aria-label="Encuadrar la foto"
      // Escape leaves this photo out
      onCancel={(event) => {
        event.preventDefault();
        done(null);
      }}
    >
      <h2>
        Encuadrar {total > 1 && `(${number} de ${total})`}
      </h2>
      <p>Arrastrá la foto para acomodarla.</p>

      <div
        className="admin-crop__frame"
        tabIndex={0}
        aria-label="Mover la foto con las flechas"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          dragRef.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerMove={drag}
        onPointerUp={stop}
        onPointerCancel={stop}
        onKeyDown={handleKey}
      >
        {url && (
          <img
            src={url}
            alt=""
            draggable={false}
            style={{
              width: `${(size.width / rect.width) * 100}%`,
              height: `${(size.height / rect.height) * 100}%`,
              left: `${(-rect.x / rect.width) * 100}%`,
              top: `${(-rect.y / rect.height) * 100}%`,
            }}
          />
        )}
        {/* What the square pictures of the catalog show */}
        <span className="admin-crop__square" aria-hidden="true" />
      </div>
      <p>Entre las líneas es lo que se ve en el listado.</p>

      <label className="admin-crop__zoom">
        Zoom
        <input
          type="range"
          min="1"
          max={MAX_ZOOM}
          step="0.05"
          value={view.zoom}
          onChange={(event) => {
            const zoom = Number(event.target.value);
            setView((current) => moveView(size, { ...current, zoom }, 0, 0));
          }}
        />
      </label>

      <button className="admin-btn admin-btn--primary" type="button" onClick={() => done(rect)}>
        Usar foto
      </button>
      <button className="admin-btn admin-btn--secondary" type="button" onClick={() => done(null)}>
        No subir esta
      </button>
    </dialog>
  );
}

export default CropPhoto;
