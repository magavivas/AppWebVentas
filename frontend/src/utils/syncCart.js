import { formatPrice } from "./formatPrice";

// Brings a saved cart up to date with the published products. Returns the new
// items and what to tell the customer. A new picture is not worth a message.
export function syncCart(items, products) {
  const notices = [];
  let changed = false;

  const synced = items.flatMap((item) => {
    const product = products.find((other) => other.id === item.productId);
    const variant = product?.variants.find((other) => other.size === item.size);

    if (!variant || variant.stock === 0) {
      changed = true;
      notices.push(
        `Quitamos “${item.name}” (talle ${item.size}): ya no está disponible.`,
      );
      return [];
    }

    const current = {
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
    };
    if (Object.entries(current).every(([key, value]) => item[key] === value)) {
      return [item];
    }

    changed = true;
    if (item.name !== current.name) {
      notices.push(`“${item.name}” ahora se llama “${current.name}”.`);
    }
    if (item.price !== current.price) {
      notices.push(
        `“${current.name}” (talle ${item.size}) cambió de precio: antes ${formatPrice(item.price)}, ahora ${formatPrice(current.price)}.`,
      );
    }
    return [{ ...item, ...current }];
  });

  return { items: changed ? synced : items, notices };
}
