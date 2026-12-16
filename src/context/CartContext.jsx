import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CartContext = createContext(null);
const CART_STORAGE_KEY = '@drago/cart-items';

export function CartProvider({children}) {
  const [cartItems, setCartItems] = useState({});
  const [isCartReady, setIsCartReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const restoreCart = async () => {
      try {
        const storedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);
        if (!storedCart) {
          return;
        }

        const parsedCart = JSON.parse(storedCart);
        if (
          !parsedCart ||
          typeof parsedCart !== 'object' ||
          Array.isArray(parsedCart)
        ) {
          throw new Error('Stored cart data is invalid.');
        }

        if (isMounted) {
          setCartItems(parsedCart);
        }
      } catch (error) {
        console.error('Unable to restore cart:', error);
      } finally {
        if (isMounted) {
          setIsCartReady(true);
        }
      }
    };

    restoreCart();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isCartReady) {
      return;
    }

    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems)).catch(
      error => console.error('Unable to save cart:', error),
    );
  }, [cartItems, isCartReady]);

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
