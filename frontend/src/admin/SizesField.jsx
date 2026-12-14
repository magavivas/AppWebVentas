import { useState } from "react";
import { parseStock, QUICK_SIZES } from "./productRules";

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

// The sizes of the product and how many units there are of each. A size with 0
// units is shown as sold out in the store.
function SizesField({ sizes, defaultStock, onChange }) {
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
        : [...sizes, { size, stock: defaultStock }],
    );

  const setStock = (size, stock) =>
    onChange(
      sizes.map((row) => (same(row.size, size) ? { ...row, stock } : row)),
    );

  const addDraft = () => {
    const size = draft.trim();
    if (size && !has(size)) {
      onChange([...sizes, { size, stock: defaultStock }]);
    }
    setDraft("");
    setAdding(false);
  };

  return (
    <fieldset className="admin-sizes">
      <legend>Talles y stock</legend>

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

      {sizes.length > 0 && (
        <>
          <p className="admin-stock__hint">
            Cantidad de cada talle. Si no quedan, poné 0.
          </p>
          <ul className="admin-stock">
            {sizes.map(({ size, stock }) => (
              <li key={size}>
                <label>
                  Talle {size}
                  <input
                    inputMode="numeric"
                    maxLength={6}
                    value={stock}
                    onChange={(event) => setStock(size, event.target.value)}
                  />
                </label>
                {parseStock(stock) === 0 && <span>Sin stock</span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </fieldset>
  );
}

export default SizesField;
