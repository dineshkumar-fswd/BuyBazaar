import { createContext, useContext, useEffect, useState } from 'react';

const WishlistContext = createContext(null);
const WISHLIST_STORAGE_KEY = 'buybazaar_wishlist_v1';

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const isInWishlist = (productId) =>
    items.some((item) => String(item.id) === String(productId));

  const addToWishlist = (product) => {
    if (!product || !product.id) return false;
    let added = false;
    setItems((prev) => {
      if (prev.some((item) => String(item.id) === String(product.id))) {
        return prev;
      }
      added = true;
      return [...prev, product];
    });
    return added;
  };

  const removeFromWishlist = (productId) => {
    setItems((prev) => prev.filter((item) => String(item.id) !== String(productId)));
  };

  const toggleWishlist = (product) => {
    if (!product || !product.id) return false;
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      return false;
    }
    setItems((prev) => [...prev, product]);
    return true;
  };

  const clearWishlist = () => setItems([]);

  return (
    <WishlistContext.Provider
      value={{
        items,
        wishlistCount: items.length,
        isInWishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within a WishlistProvider');
  return ctx;
}
