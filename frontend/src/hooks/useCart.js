import { useEffect, useState } from "react";
import { syncCart } from "../utils/syncCart";

const CART_STORAGE_KEY = "malva-store:cart";
// What changed in the cart, kept until the customer has seen it
const NOTICES_STORAGE_KEY = "malva-store:cart-notices";

// The same product in a different size is a separate cart line.
function isSameLine(item, productId, size) {
  return item.productId === productId && item.size === size;
}

function isValidCartItem(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    item.productId !== undefined &&
    item.productId !== null &&
    item.size !== undefined &&
    item.size !== null &&
    typeof item.name === "string" &&
    Number.isFinite(item.price) &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
}

// Cleans whatever comes from localStorage: drops invalid entries, keeps only
// known fields and merges repeated lines (same product and size).
function normalizeCartItems(items) {
  return items.filter(isValidCartItem).reduce((result, savedItem) => {
    // Sizes used to be saved as numbers; they are text now.
    const item = { ...savedItem, size: String(savedItem.size) };
    const existingItem = result.find((current) =>
      isSameLine(current, item.productId, item.size)
    );

    if (existingItem) {
      existingItem.quantity += item.quantity;
      return result;
    }

    result.push({
      productId: item.productId,
      name: item.name,
      price: item.price,
      image: typeof item.image === "string" ? item.image : "",
      size: item.size,
      quantity: item.quantity,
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
    // Corrupt JSON or storage unavailable: start with an empty cart.
    return [];
  }
}

function loadNotices() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(NOTICES_STORAGE_KEY));
    return Array.isArray(saved)
      ? saved.filter((notice) => typeof notice === "string")
      : [];
  } catch {
    return [];
  }
}

function save(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // If the browser cannot save (private mode, quota full),
    // the cart keeps working in memory.
  }
}

// `products` is the loaded catalog, or null while there is none
function useCart(products = null) {
  // Restore the saved cart on startup.
  const [cartItems, setCartItems] = useState(loadCart);
  const [notices, setNotices] = useState(loadNotices);
  const [syncedWith, setSyncedWith] = useState(null);

  // Checked once for each catalog that arrives, not on every change of the cart:
  // two tabs with different catalogs would keep correcting each other.
  if (products && products !== syncedWith) {
    setSyncedWith(products);
    const result = syncCart(cartItems, products);
    if (result.items !== cartItems) setCartItems(result.items);
    if (result.notices.length > 0) {
      setNotices([...new Set([...notices, ...result.notices])]);
    }
  }

  // Persist every cart change to localStorage.
  useEffect(() => {
    save(CART_STORAGE_KEY, cartItems);
  }, [cartItems]);

  useEffect(() => {
    save(NOTICES_STORAGE_KEY, notices);
  }, [notices]);

  // Stay in sync when the cart changes in another tab.
  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === CART_STORAGE_KEY || event.key === null) {
        setCartItems(loadCart());
      }
      if (event.key === NOTICES_STORAGE_KEY || event.key === null) {
        setNotices(loadNotices());
      }
    }

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  function addToCart(newItem) {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) =>
        isSameLine(item, newItem.productId, newItem.size)
      );

      // Same product and size already in the cart: add up the quantity.
      if (existingItem) {
        return currentItems.map((item) =>
          isSameLine(item, newItem.productId, newItem.size)
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      }

      return [
        ...currentItems,
        {
          productId: newItem.productId,
          name: newItem.name,
          price: newItem.price,
          image: newItem.image ?? "",
          size: newItem.size,
          quantity: newItem.quantity,
        },
      ];
    });
  }

  function removeFromCart(productId, size) {
    setCartItems((currentItems) =>
      currentItems.filter((item) => !isSameLine(item, productId, size))
    );
  }

  function updateQuantity(productId, size, quantity) {
    setCartItems((currentItems) =>
      currentItems.map((item) =>
        isSameLine(item, productId, size)
          ? { ...item, quantity: Math.max(1, quantity) }
          : item
      )
    );
  }

  function clearCart() {
    setCartItems([]);
    setNotices([]);
  }

  // Totals are always derived from price and quantity, so they never go
  // out of sync.
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const cartItemsCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return {
    cartItems,
    cartTotal,
    cartItemsCount,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    notices,
    dismissNotices: () => setNotices([]),
  };
}

export default useCart;
