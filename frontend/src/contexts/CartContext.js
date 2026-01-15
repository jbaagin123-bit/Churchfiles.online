import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { cartAPI } from "@/lib/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

const CART_SESSION_KEY = "churchfiles_cart_session";

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const getSessionId = () => {
    let sessionId = localStorage.getItem(CART_SESSION_KEY);
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem(CART_SESSION_KEY, sessionId);
    }
    return sessionId;
  };

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const sessionId = user ? null : getSessionId();
      const response = await cartAPI.get(sessionId);
      setCart(response.data.cart);
      setItems(response.data.items || []);
      setTotal(response.data.total || 0);
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (itemType, itemId, quantity = 1) => {
    try {
      const sessionId = user ? null : getSessionId();
      await cartAPI.add({ item_type: itemType, item_id: itemId, quantity, session_id: sessionId });
      await fetchCart();
      return true;
    } catch (error) {
      console.error("Error adding to cart:", error);
      return false;
    }
  };

  const removeFromCart = async (itemType, itemId) => {
    try {
      const sessionId = user ? null : getSessionId();
      await cartAPI.remove({ item_type: itemType, item_id: itemId, session_id: sessionId });
      await fetchCart();
      return true;
    } catch (error) {
      console.error("Error removing from cart:", error);
      return false;
    }
  };

  const clearCart = async () => {
    try {
      const sessionId = user ? null : getSessionId();
      await cartAPI.clear(sessionId);
      setCart(null);
      setItems([]);
      setTotal(0);
      return true;
    } catch (error) {
      console.error("Error clearing cart:", error);
      return false;
    }
  };

  const itemCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  return (
    <CartContext.Provider value={{ cart, items, total, itemCount, loading, addToCart, removeFromCart, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
