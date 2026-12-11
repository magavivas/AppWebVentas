import "./QuantitySelector.css";

// There is no upper limit: stock is only informative.
function QuantitySelector({ quantity, onChangeQuantity }) {
  return (
    <div className="quantity-selector" role="group" aria-label="Cantidad">
      <button
        type="button"
        onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
        aria-label="Restar una unidad"
      >
        −
      </button>
      <span aria-live="polite">{quantity}</span>
      <button
        type="button"
        onClick={() => onChangeQuantity(quantity + 1)}
        aria-label="Sumar una unidad"
      >
        +
      </button>
    </div>
  );
}

export default QuantitySelector;
