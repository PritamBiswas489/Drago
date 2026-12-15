import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

const CartContext = createContext(null);

export function CartProvider({children}) {
  const [cartItems, setCartItems] = useState({});

  const addCartItem = useCallback(item => {
    setCartItems(currentItems => {
      const currentItem = currentItems[item.id];
      const quantity =
        (Number(currentItem?.quantity) || 0) + (Number(item.quantity) || 1);

      return {
        ...currentItems,
        [item.id]: {...item, quantity: String(quantity)},
      };
    });
  }, []);

  const updateCartItemQuantity = useCallback((itemId, quantity) => {
    setCartItems(currentItems => {
      const item = currentItems[itemId];
      if (!item) {
        return currentItems;
      }

      if (quantity < 1) {
        const remainingItems = {...currentItems};
        delete remainingItems[itemId];
        return remainingItems;
      }

      return {
        ...currentItems,
        [itemId]: {...item, quantity: String(quantity)},
      };
    });
  }, []);

  const removeCartItem = useCallback(itemId => {
    setCartItems(currentItems => {
      const remainingItems = {...currentItems};
      delete remainingItems[itemId];
      return remainingItems;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCartItems({});
  }, []);

  const value = useMemo(
    () => ({
      cartItems,
      addCartItem,
      updateCartItemQuantity,
      removeCartItem,
      clearCart,
    }),
    [addCartItem, cartItems, clearCart, removeCartItem, updateCartItemQuantity],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
