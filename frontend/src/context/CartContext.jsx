import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pir_cart')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('pir_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (newItem) => {
    setItems((prev) => [...prev, { ...newItem, cartItemId: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}` }]);
  };

  const removeFromCart = (cartItemId) => {
    setItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => setItems([]);

  const totalAmountInPaise = items.reduce((sum, item) => sum + (Number(item.subtotalInPaise) || (Number(item.unitPriceInPaise || 0) * Number(item.quantity || 1))), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount: items.length,
        totalAmountInPaise,
        totalAmountInRupees: totalAmountInPaise / 100,
        addToCart,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);