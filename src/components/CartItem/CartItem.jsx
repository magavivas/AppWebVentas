import "./CartItem.css";

function CartItem({ item, onRemoveFromCart }) {
  const formattedPrice = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(item.precio);

  const formattedSubtotal = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(item.subtotal);

  return (
    <article className="cart-item">
      <img className="cart-item__image" src={item.imagen} alt={item.nombre} />

      <div className="cart-item__content">
        <h3>{item.nombre}</h3>

        <p className="cart-item__detail">Talle: {item.talle}</p>
        <p className="cart-item__detail">Cantidad: {item.cantidad}</p>
        <p className="cart-item__detail">Precio unitario: {formattedPrice}</p>

        <div className="cart-item__footer">
          <strong>{formattedSubtotal}</strong>

          <button
            type="button"
            onClick={() => onRemoveFromCart(item.productId, item.talle)}
          >
            Eliminar
          </button>
        </div>
      </div>
    </article>
  );
}

export default CartItem;