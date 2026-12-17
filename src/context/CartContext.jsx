import { createContext, useContext, useEffect, useState } from 'react';
import { getDiscountedPrice } from '../utils/helpers';

const CartContext = createContext();
const CART_KEY = 'buybazaar_cart';

export function CartProvider({ children }) {
  // Load saved cart from localStorage on first render
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Save cart to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  // Add item or increase quantity if already in cart
  function addToCart(product, quantity = 1) {
    const stock = product.stock ?? 20;
    const safeQty = Math.max(1, Number(quantity) || 1);
    if (stock <= 0) return;
    const finalPrice = getDiscountedPrice(product.price, product.discountPercentage);

    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const maxStock = existing.stock ?? stock;
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(maxStock, item.quantity + safeQty) }
            : item
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          price: finalPrice,
          originalPrice: product.price,
          discountPercentage: product.discountPercentage || 0,
          thumbnail: product.thumbnail,
          category: product.category,
          stock,
          quantity: Math.min(stock, safeQty),
        },
      ];
    });
  }

  function removeFromCart(productId) {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  }

  function increaseQuantity(productId) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const maxStock = item.stock ?? 99;
        return { ...item, quantity: Math.min(maxStock, item.quantity + 1) };
      })
    );
  }

  function decreaseQuantity(productId) {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function clearCart() {
    setItems([]);
  }

  // Cart totals calculated simply
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const shippingCost = items.length === 0 || subtotal >= 999 ? 0 : 99;
  const total = Number((subtotal + shippingCost).toFixed(2));
  const remainingForFreeShipping = Math.max(0, Number((999 - subtotal).toFixed(2)));

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        shippingCost,
        total,
        remainingForFreeShipping,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
