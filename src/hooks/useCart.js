import { useState } from "react";

function useCart() {
  const [cartItems, setCartItems] = useState([]);

  function addToCart(newItem) {
    setCartItems((currentItems) => {
        // gaurdamos el producto y el talle 
      const existingItem = currentItems.find(
        (item) =>
          item.productId === newItem.productId && item.talle === newItem.talle
      );

      if (existingItem) {
        return currentItems.map((item) => {
          if (
            item.productId === newItem.productId &&
            item.talle === newItem.talle
          ) {
            const updatedQuantity = item.cantidad + newItem.cantidad;

            return {
              ...item,
              cantidad: updatedQuantity,
              subtotal: item.precio * updatedQuantity,
            };
          }

          return item;
        });
      }

      return [...currentItems, newItem];
    });
  }

  function removeFromCart(productId, talle) {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => !(item.productId === productId && item.talle === talle)
      )
    );
  }

  function clearCart() {
    setCartItems([]);
  }

  const cartTotal = cartItems.reduce((total, item) => {
    return total + item.subtotal;
  }, 0);

  const cartItemsCount = cartItems.reduce((total, item) => {
    return total + item.cantidad;
  }, 0);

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