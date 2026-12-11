import { formatPrice } from "../../utils/formatPrice";
import PhotoPlaceholder from "../PhotoPlaceholder/PhotoPlaceholder";
import QuantitySelector from "../QuantitySelector/QuantitySelector";
import "./CartItem.css";

function CartItem({ item, onUpdateQuantity, onRemoveFromCart }) {
  return (
    <article className="cart-item">
      <div className="cart-item__photo">
        {item.image ? (
          <img src={item.image} alt="" />
        ) : (
          <PhotoPlaceholder label="Sin imagen" />
        )}
      </div>

      <div>
        <h3>{item.name}</h3>
        <p className="cart-item__detail">
          Talle {item.size} · {formatPrice(item.price)} c/u
        </p>

        <div className="cart-item__row">
          <QuantitySelector
            quantity={item.quantity}
            onChangeQuantity={(quantity) =>
              onUpdateQuantity(item.productId, item.size, quantity)
            }
          />
          <span>{formatPrice(item.price * item.quantity)}</span>
        </div>

        <button
          className="cart-item__remove"
          type="button"
          onClick={() => onRemoveFromCart(item.productId, item.size)}
          aria-label={`Eliminar ${item.name} talle ${item.size} del carrito`}
        >
          Eliminar
        </button>
      </div>
    </article>
  );
}

export default CartItem;
