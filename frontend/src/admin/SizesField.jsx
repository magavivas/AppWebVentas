import { QUICK_SIZES } from "./productRules";

function SizesField({ sizes, onChange }) {
  const has = (size) =>
    sizes.some((row) => row.size.trim().toLowerCase() === size.toLowerCase());

  const update = (index, changes) =>
    onChange(
      sizes.map((row, i) => (i === index ? { ...row, ...changes } : row)),
    );

  const add = (size) => onChange([...sizes, { size, stock: "" }]);

  return (
    <fieldset className="admin-sizes">
      <legend>Talles y stock</legend>

      <div className="admin-filters">
        {QUICK_SIZES.map((size) => (
          <button
            key={size}
            type="button"
            disabled={has(size)}
            onClick={() => add(size)}
          >
            + {size}
          </button>
        ))}
        <button type="button" onClick={() => add("")}>
          + Otro
        </button>
      </div>

      {sizes.map((row, index) => (
        // Rows have no id and are only added at the end or removed
        <div className="admin-sizes__row" key={index}>
          <label>
            Talle
            <input
              maxLength={20}
              value={row.size}
              onChange={(event) => update(index, { size: event.target.value })}
            />
          </label>
          <label>
            Cantidad
            <input
              inputMode="numeric"
              placeholder="0"
              value={row.stock}
              onChange={(event) => update(index, { stock: event.target.value })}
            />
          </label>
          <button
            className="admin-btn admin-btn--danger admin-btn--small"
            type="button"
            aria-label={`Quitar talle ${row.size}`}
            onClick={() => onChange(sizes.filter((_, i) => i !== index))}
          >
            Quitar
          </button>
        </div>
      ))}
    </fieldset>
  );
}

export default SizesField;
