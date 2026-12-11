import "./SizeSelector.css";

// Sold out sizes are crossed out and cannot be chosen.
function SizeSelector({ variants, selectedSize, onSelectSize }) {
  return (
    <div className="size-selector">
      <p>
        Talle
        <span>{selectedSize ? `Elegiste ${selectedSize}` : "Seleccioná un talle"}</span>
      </p>

      <div className="size-selector__options">
        {variants.map(({ size, stock }) => (
          <button
            key={size}
            type="button"
            disabled={stock === 0}
            onClick={() => onSelectSize(size)}
            aria-pressed={selectedSize === size}
            aria-label={stock === 0 ? `${size}, sin stock` : undefined}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  );
}

export default SizeSelector;
