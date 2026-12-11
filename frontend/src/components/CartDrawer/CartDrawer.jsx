import { useState } from "react";
import { Link } from "react-router-dom";
import { buildWhatsAppUrl, FREE_SHIPPING_FROM } from "../../config/store";
import { formatPrice } from "../../utils/formatPrice";
import { buildOrderMessage } from "../../utils/orderMessage";
import CartItem from "../CartItem/CartItem";
import Drawer from "../Drawer/Drawer";
import Icon from "../Icon/Icon";
import "./CartDrawer.css";

function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  cartTotal,
  cartItemsCount,
  onUpdateQuantity,
  onRemoveFromCart,
  onClearCart,
  notices,
  onDismissNotices,
}) {
  // Emptying the cart takes two clicks.
  const [isConfirming, setIsConfirming] = useState(false);

  function handleClose() {
    setIsConfirming(false);
    onClose();
  }

  function handleClear() {
    if (!isConfirming) {
      setIsConfirming(true);
      return;
    }

    setIsConfirming(false);
    onClearCart();
  }

  return (
    <Drawer isOpen={isOpen} onClose={handleClose} label="Carrito">
      <div className="cart__header">
        <h2>Tu carrito</h2>
        <button type="button" onClick={handleClose} aria-label="Cerrar">
          <Icon name="close" />
        </button>
      </div>

      {notices.length > 0 && (
        <div className="cart__notices" role="alert">
          <ul>
            {notices.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
          <button className="text-button" type="button" onClick={onDismissNotices}>
            Entendido
          </button>
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="cart__empty">
          <h3>Tu carrito está vacío</h3>
          <p>Sumá tus prendas favoritas y armá el pedido.</p>
          <Link className="button" to="/tienda" onClick={handleClose}>
            Ir a la tienda
          </Link>
        </div>
      ) : (
        <>
          <div className="cart__items">
            {cartItems.map((item) => (
              <CartItem
                key={`${item.productId}-${item.size}`}
                item={item}
                onUpdateQuantity={onUpdateQuantity}
                onRemoveFromCart={onRemoveFromCart}
              />
            ))}
          </div>

          <div className="cart__summary">
            <div className="cart__line">
              <span>
                Subtotal ({cartItemsCount} {cartItemsCount === 1 ? "prenda" : "prendas"})
              </span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            <div className="cart__line">
              <span>Envío</span>
              <span>{cartTotal >= FREE_SHIPPING_FROM ? "Gratis" : "A coordinar"}</span>
            </div>
            <div className="cart__line cart__line--total">
              <span>Total</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>

            <div className="cart__actions">
              <button className="button button--outline" type="button" onClick={handleClear}>
                {isConfirming ? "¿Confirmás?" : "Vaciar"}
              </button>
              <a
                className="button button--whatsapp"
                href={buildWhatsAppUrl(buildOrderMessage(cartItems, cartTotal))}
                target="_blank"
                rel="noreferrer"
              >
                Enviar pedido por WhatsApp
              </a>
            </div>
          </div>
        </>
      )}
    </Drawer>
  );
}

export default CartDrawer;
