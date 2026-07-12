import { Link } from "react-router-dom";
import CartItem from "../../components/CartItem/CartItem";
import "./Cart.css";

const WHATSAPP_PHONE = "3513194345";

function formatPrice(value){
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value)
}

function Cart({ cartItems = [], cartTotal = 0, onRemoveFromCart }) {
  const formattedTotal = formatPrice(cartTotal);

  const orderMessage = cartItems.map((item, index) => {
    return `${index+1}. ${item.nombre}
    Talle: ${item.talle}
    Cantidad: ${item.cantidad}
    Subtotal: ${formatPrice(item.subtotal)}`;
  }).join("\n\n")

  const whatsappMessage = `Hola! Quiero hacer este pedido:
    ${orderMessage}
    
    Total: ${formattedTotal}`

  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  if (cartItems.length === 0) {
    return (
      <main className="cart cart--empty">
        <h1>Tu carrito esta vacio</h1>
        <p>Agrega productos para preparar tu pedido.</p>

        <Link className="cart__link" to="/">
          Ver productos
        </Link>
      </main>
    );
  }

  return (
    <main className="cart">
      <header className="cart__header">
        <h1>Carrito</h1>
        <p>Revisa tu pedido antes de enviarlo.</p>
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
            <strong>{formattedTotal}</strong>
          </div>

          <a
            className="cart__whatsapp"
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
          >
            Enviar pedido por Whatsapp
          </a>

        </aside>
      </section>
    </main>
  );
}

export default Cart;