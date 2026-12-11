import { useState } from "react";
import { QUICK_SIZES } from "./productRules";

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

// Only the sizes: a size that is selected is available in the store.
function SizesField({ sizes, onChange }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  const has = (size) => sizes.some((row) => same(row.size, size));

  // Sizes outside the quick list (e.g. "S" or "Único") get their own button
  const custom = sizes
    .map((row) => row.size.trim())
    .filter((size) => size && !QUICK_SIZES.some((quick) => same(quick, size)));

  const toggle = (size) =>
    onChange(
      has(size)
        ? sizes.filter((row) => !same(row.size, size))
        : [...sizes, { size }],
    );

  const addDraft = () => {
    const size = draft.trim();
    if (size && !has(size)) onChange([...sizes, { size }]);
    setDraft("");
    setAdding(false);
  };

  return (
    <fieldset className="admin-sizes">
      <legend>Talles disponibles</legend>

      <div className="admin-filters">
        {[...QUICK_SIZES, ...custom].map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={has(size)}
            onClick={() => toggle(size)}
          >
            {size}
          </button>
        ))}
        {!adding && (
          <button type="button" onClick={() => setAdding(true)}>
            + Otro
          </button>
        )}
      </div>

      {adding && (
        <div className="admin-sizes__add">
          <label>
            Nuevo talle
            <input
              autoFocus
              maxLength={20}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addDraft();
                }
              }}
            />
          </label>
          <button
            className="admin-btn admin-btn--primary admin-btn--small"
            type="button"
            onClick={addDraft}
          >
            Agregar
          </button>
        </div>
      )}
    </fieldset>
  );
}

export default SizesField;
