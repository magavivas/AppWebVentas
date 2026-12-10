import { useEffect, useState } from "react";

const CART_STORAGE_KEY = "malva-store:cart";

// Un mismo producto con distinto talle es una línea distinta del carrito.
function isSameLine(item, productId, talle) {
  return item.productId === productId && item.talle === talle;
}

function isValidCartItem(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    item.productId !== undefined &&
    item.productId !== null &&
    item.talle !== undefined &&
    item.talle !== null &&
    typeof item.nombre === "string" &&
    Number.isFinite(item.precio) &&
    Number.isInteger(item.cantidad) &&
    item.cantidad > 0
  );
}

// Limpia lo que venga de localStorage: descarta datos inválidos, conserva
// solo los campos conocidos y une líneas repetidas (mismo producto y talle).
function normalizeCartItems(items) {
  return items.filter(isValidCartItem).reduce((result, item) => {
    const existingItem = result.find((current) =>
      isSameLine(current, item.productId, item.talle)
    );

    if (existingItem) {
      existingItem.cantidad += item.cantidad;
      return result;
    }

    result.push({
      productId: item.productId,
      nombre: item.nombre,
      precio: item.precio,
      imagen: typeof item.imagen === "string" ? item.imagen : "",
      talle: item.talle,
      cantidad: item.cantidad,
    });
    return result;
  }, []);
}

function loadCart() {
  try {
    const storedCart = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!storedCart) return [];

    const parsedCart = JSON.parse(storedCart);
    return Array.isArray(parsedCart) ? normalizeCartItems(parsedCart) : [];
  } catch {
    // JSON dañado o almacenamiento no disponible: empezamos con el carrito vacío.
    return [];
  }
}

function saveCart(items) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Si el navegador no permite guardar (modo privado, cuota llena),
    // el carrito sigue funcionando en memoria.
  }
}

function useCart() {
  // Se recupera el carrito guardado al iniciar la aplicación.
  const [cartItems, setCartItems] = useState(loadCart);

  // Cada cambio del carrito se guarda en localStorage.
  useEffect(() => {
    saveCart(cartItems);
  }, [cartItems]);

  // Si el carrito cambia en otra pestaña del mismo navegador, se sincroniza.
  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === CART_STORAGE_KEY || event.key === null) {
        setCartItems(loadCart());
      }
    }

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  function addToCart(newItem) {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) =>
        isSameLine(item, newItem.productId, newItem.talle)
      );

      // Si ya está el mismo producto con el mismo talle, se suma la cantidad.
      if (existingItem) {
        return currentItems.map((item) =>
          isSameLine(item, newItem.productId, newItem.talle)
            ? { ...item, cantidad: item.cantidad + newItem.cantidad }
            : item
        );
      }

      return [
        ...currentItems,
        {
          productId: newItem.productId,
          nombre: newItem.nombre,
          precio: newItem.precio,
          imagen: newItem.imagen ?? "",
          talle: newItem.talle,
          cantidad: newItem.cantidad,
        },
      ];
    });
  }

  function removeFromCart(productId, talle) {
    setCartItems((currentItems) =>
      currentItems.filter((item) => !isSameLine(item, productId, talle))
    );
  }

  function clearCart() {
    setCartItems([]);
  }

  // El subtotal se calcula siempre a partir de precio y cantidad, para que
  // nunca quede desincronizado.
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.precio * item.cantidad,
    0
  );

  const cartItemsCount = cartItems.reduce(
    (total, item) => total + item.cantidad,
    0
  );

  return {
    cartItems,
    cartTotal,
    cartItemsCount,
    addToCart,
    removeFromCart,
    clearCart,
  };
}

export default useCart;
