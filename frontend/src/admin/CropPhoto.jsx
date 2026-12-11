import { useEffect, useRef, useState } from "react";
import { centeredPart, cropRect, initialView, MAX_ZOOM, moveView } from "./photoCrop";

const KEY_MOVES = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
};

// Position of an image so that only `part` of it shows inside a box
const showing = (size, part) => ({
  width: `${(size.width / part.width) * 100}%`,
  height: `${(size.height / part.height) * 100}%`,
  left: `${(-part.x / part.width) * 100}%`,
  top: `${(-part.y / part.height) * 100}%`,
});

// Dashed outline of what a place of another shape shows, inside the frame
function outline(frameRatio, ratio) {
  if (ratio >= frameRatio) {
    const height = (frameRatio / ratio) * 100;
    return { left: 0, right: 0, height: `${height}%`, top: `${(100 - height) / 2}%` };
  }
  const width = (ratio / frameRatio) * 100;
  return { top: 0, bottom: 0, width: `${width}%`, left: `${(100 - width) / 2}%` };
}

// Asks which part of a photo to keep and shows how it will look in each place
// of the store. `done` receives the rectangle, or null.
function CropPhoto({ file, size, number = 1, total = 1, frame, done }) {
  const [view, setView] = useState(() => initialView(size));
  const [url, setUrl] = useState("");
  const dialogRef = useRef(null);
  const dragRef = useRef(null);
  const rect = cropRect(size, view, frame.ratio);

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
    setView((current) => moveView(size, current, dx, dy, frame.ratio));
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
      moveView(size, current, move[0] * step, move[1] * step, frame.ratio),
    );
  }

  return (
    <dialog
      ref={dialogRef}
      className={`admin-crop ${frame.ratio > 1 ? "admin-crop--wide" : ""}`}
      aria-label={frame.title}
      // Escape leaves this photo out
      onCancel={(event) => {
        event.preventDefault();
        done(null);
      }}
    >
      <h2>
        {frame.title} {total > 1 && `(${number} de ${total})`}
      </h2>
      <p>Arrastrá la foto para acomodarla.</p>

      <div
        className="admin-crop__frame"
        style={{ "--ratio": frame.ratio, aspectRatio: frame.ratio }}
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
        {frame.places
          .filter((place) => place.onFrame)
          .map((place) => (
            <span
              key={place.label}
              className="admin-crop__outline"
              style={outline(frame.ratio, place.ratio)}
              aria-hidden="true"
            />
          ))}
      </div>
      <p>{frame.hint}</p>

      {frame.places.length > 0 && (
        <div className="admin-crop__places">
          {frame.places.map((place) => (
            <figure key={place.label}>
              <div style={{ aspectRatio: place.ratio }}>
                {url && (
                  <img
                    src={url}
                    alt=""
                    style={showing(size, centeredPart(rect, place.ratio))}
                  />
                )}
              </div>
              <figcaption>{place.label}</figcaption>
            </figure>
          ))}
        </div>
      )}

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
            setView((current) =>
              moveView(size, { ...current, zoom }, 0, 0, frame.ratio),
            );
          }}
        />
      </label>

      <button
        className="admin-btn admin-btn--primary"
        type="button"
        onClick={() => done(rect)}
      >
        Usar foto
      </button>
      <button
        className="admin-btn admin-btn--secondary"
        type="button"
        onClick={() => done(null)}
      >
        {frame.skipLabel ?? "No subir esta"}
      </button>
    </dialog>
  );
}

export default CropPhoto;
