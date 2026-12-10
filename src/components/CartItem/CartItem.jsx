import { formatPrice } from "../../utils/formatPrice";
import "./CartItem.css";

function CartItem({ item, onRemoveFromCart }) {
  const subtotal = item.precio * item.cantidad;

  return (
    <article className="cart-item">
      {item.imagen ? (
        <img className="cart-item__image" src={item.imagen} alt={item.nombre} />
      ) : (
        <div
          className="cart-item__image"
          role="img"
          aria-label={`${item.nombre} (sin imagen)`}
        />
      )}

      <div className="cart-item__content">
        <h3>{item.nombre}</h3>

        <p className="cart-item__detail">Talle: {item.talle}</p>
        <p className="cart-item__detail">Cantidad: {item.cantidad}</p>
        <p className="cart-item__detail">
          Precio unitario: {formatPrice(item.precio)}
        </p>

        <div className="cart-item__footer">
          <strong>{formatPrice(subtotal)}</strong>

          <button
            type="button"
            onClick={() => onRemoveFromCart(item.productId, item.talle)}
            aria-label={`Eliminar ${item.nombre} talle ${item.talle} del carrito`}
          >
            Eliminar
          </button>
        </div>
      </div>
    </article>
  );
}

export default CartItem;
