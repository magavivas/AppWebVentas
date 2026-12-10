import { formatPrice } from "../../utils/formatPrice";
import "./CartItem.css";

function CartItem({ item, onRemoveFromCart }) {
  const subtotal = item.price * item.quantity;

  return (
    <article className="cart-item">
      {item.image ? (
        <img className="cart-item__image" src={item.image} alt={item.name} />
      ) : (
        <div
          className="cart-item__image"
          role="img"
          aria-label={`${item.name} (sin imagen)`}
        />
      )}

      <div className="cart-item__content">
        <h3>{item.name}</h3>

        <p className="cart-item__detail">Talle: {item.size}</p>
        <p className="cart-item__detail">Cantidad: {item.quantity}</p>
        <p className="cart-item__detail">
          Precio unitario: {formatPrice(item.price)}
        </p>

        <div className="cart-item__footer">
          <strong>{formatPrice(subtotal)}</strong>

          <button
            type="button"
            onClick={() => onRemoveFromCart(item.productId, item.size)}
            aria-label={`Eliminar ${item.name} talle ${item.size} del carrito`}
          >
            Eliminar
          </button>
        </div>
      </div>
    </article>
  );
}

export default CartItem;
