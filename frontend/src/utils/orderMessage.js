import { formatPrice } from "./formatPrice";

export function buildOrderMessage(cartItems, cartTotal) {
  const orderLines = cartItems.map((item, index) =>
    [
      `${index + 1}. ${item.name}`,
      `Talle: ${item.size}`,
      `Cantidad: ${item.quantity}`,
      `Subtotal: ${formatPrice(item.price * item.quantity)}`,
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
