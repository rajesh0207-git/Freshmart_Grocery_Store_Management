import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], total_amount: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await api.get('/api/cart/');
      setCart(response.data);
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setLoading(false);
    }
  };

  // Reload cart whenever user log in status changes
  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCart({ items: [], total_amount: 0 });
    }
  }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      toast.error("Please login to add items to your cart.");
      return false;
    }
    try {
      await api.post('/api/cart/add', { product_id: productId, quantity });
      toast.success("Added to cart!");
      await fetchCart();
      return true;
    } catch (error) {
      const message = error.response?.data?.detail || "Failed to add to cart.";
      toast.error(message);
      return false;
    }
  };

  const updateCartQuantity = async (itemId, quantity) => {
    if (quantity <= 0) {
      return removeFromCart(itemId);
    }
    try {
      await api.put(`/api/cart/item/${itemId}`, { quantity });
      await fetchCart();
    } catch (error) {
      const message = error.response?.data?.detail || "Failed to update quantity.";
      toast.error(message);
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      await api.delete(`/api/cart/item/${itemId}`);
      toast.success("Item removed from cart.");
      await fetchCart();
    } catch (error) {
      toast.error("Failed to remove item.");
    }
  };

  const clearCartState = () => {
    setCart({ items: [], total_amount: 0 });
  };

  const value = {
    cart,
    loading,
    fetchCart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCartState,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
