import { Link } from "react-router-dom";
import CartItem from "../../components/CartItem/CartItem";
import { buildWhatsAppUrl } from "../../config/store";
import { formatPrice } from "../../utils/formatPrice";
import "./Cart.css";

function buildOrderMessage(cartItems, cartTotal) {
  const orderLines = cartItems.map((item, index) =>
    [
      `${index + 1}. ${item.nombre}`,
      `Talle: ${item.talle}`,
      `Cantidad: ${item.cantidad}`,
      `Subtotal: ${formatPrice(item.precio * item.cantidad)}`,
    ].join("\n")
  );

  return [
    "¡Hola! Quiero hacer este pedido:",
    "",
    orderLines.join("\n\n"),
    "",
    `Total: ${formatPrice(cartTotal)}`,
  ].join("\n");
}

function Cart({ cartItems = [], cartTotal = 0, onRemoveFromCart, onClearCart }) {
  if (cartItems.length === 0) {
    return (
      <main className="cart cart--empty">
        <h1>Tu carrito está vacío</h1>
        <p>Agregá productos para preparar tu pedido.</p>

        <Link className="cart__link" to="/">
          Ver productos
        </Link>
      </main>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(buildOrderMessage(cartItems, cartTotal));

  function handleClearCart() {
    if (window.confirm("¿Querés quitar todos los productos del carrito?")) {
      onClearCart();
    }
  }

  return (
    <main className="cart">
      <header className="cart__header">
        <h1>Carrito</h1>
        <p>Revisá tu pedido antes de enviarlo.</p>
      </header>

      <section className="cart__content">
        <div className="cart__items">
          {cartItems.map((item) => (
            <CartItem
              key={`${item.productId}-${item.talle}`}
              item={item}
              onRemoveFromCart={onRemoveFromCart}
            />
          ))}
        </div>

        <aside className="cart__summary">
          <h2>Resumen</h2>

          <div className="cart__summary-row">
            <span>Subtotal</span>
            <strong>{formatPrice(cartTotal)}</strong>
          </div>

          <a
            className="cart__whatsapp"
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
          >
            Enviar pedido por WhatsApp
          </a>

          <button className="cart__clear" type="button" onClick={handleClearCart}>
            Vaciar carrito
          </button>
        </aside>
      </section>
    </main>
  );
}

export default Cart;
