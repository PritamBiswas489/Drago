import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

const WishlistContext = createContext(null);

export function WishlistProvider({children}) {
  const [wishlistItems, setWishlistItems] = useState({});

  const toggleWishlist = useCallback(product => {
    const productId = String(product.id);
    setWishlistItems(currentItems => {
      if (currentItems[productId]) {
        const remainingItems = {...currentItems};
        delete remainingItems[productId];
        return remainingItems;
      }

      return {...currentItems, [productId]: product};
    });
  }, []);

  const isWishlisted = useCallback(
    productId => Boolean(wishlistItems[String(productId)]),
    [wishlistItems],
  );

  const value = useMemo(
    () => ({wishlistItems, toggleWishlist, isWishlisted}),
    [isWishlisted, toggleWishlist, wishlistItems],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
