import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const WishlistContext = createContext(null);
const WISHLIST_STORAGE_KEY = '@drago/wishlist-items';

export function WishlistProvider({children}) {
  const [wishlistItems, setWishlistItems] = useState({});
  const [isWishlistReady, setIsWishlistReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const restoreWishlist = async () => {
      try {
        const storedWishlist = await AsyncStorage.getItem(WISHLIST_STORAGE_KEY);
        if (!storedWishlist) {
          return;
        }

        const parsedWishlist = JSON.parse(storedWishlist);
        if (
          !parsedWishlist ||
          typeof parsedWishlist !== 'object' ||
          Array.isArray(parsedWishlist)
        ) {
          throw new Error('Stored wishlist data is invalid.');
        }

        if (isMounted) {
          setWishlistItems(parsedWishlist);
        }
      } catch (error) {
        console.error('Unable to restore wishlist:', error);
      } finally {
        if (isMounted) {
          setIsWishlistReady(true);
        }
      }
    };

    restoreWishlist();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isWishlistReady) {
      return;
    }

    AsyncStorage.setItem(
      WISHLIST_STORAGE_KEY,
      JSON.stringify(wishlistItems),
    ).catch(error => console.error('Unable to save wishlist:', error));
  }, [isWishlistReady, wishlistItems]);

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
