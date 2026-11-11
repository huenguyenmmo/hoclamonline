"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

export interface CartItem {
  id: string;
  title: string;
  price: number;
  type: "course" | "resource" | "ai_tool";
  thumbnail_url?: string;
  thumbnailUrl?: string;
  instructorName?: string;
  slug?: string;
  format?: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: CartItem) => Promise<void>;
  removeFromCart: (id: string) => Promise<void>;
  clearCart: () => void;
  isInCart: (id: string) => boolean;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const userId = user?.id;
    if (!userId) {
      setItems([]);
      return;
    }

    let isSubscribed = true;
    fetch(`/api/cart?userId=${encodeURIComponent(userId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isSubscribed && data?.items && Array.isArray(data.items)) {
          setItems(data.items);
          if (typeof window !== "undefined") {
            localStorage.setItem(`gvcn_cart_items_${userId}`, JSON.stringify(data.items));
          }
        }
      })
      .catch((e) => console.warn("Lỗi đồng bộ giỏ hàng từ Supabase:", e));

    return () => {
      isSubscribed = false;
    };
  }, [user?.id]);

  const updateCartState = (newItems: CartItem[]) => {
    setItems(newItems);
    try {
      if (typeof window !== "undefined" && user?.id) {
        localStorage.setItem(`gvcn_cart_items_${user.id}`, JSON.stringify(newItems));
      }
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }
  };

  const addToCart = async (item: CartItem) => {
    if (items.some((i) => i.id === item.id)) return;
    const updated = [...items, item];
    updateCartState(updated);

    if (user?.id) {
      try {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            productId: item.id,
            productType: item.type,
          }),
        });
      } catch (e) {
        console.warn("Failed to sync add to cart with DB", e);
      }
    }
  };

  const removeFromCart = async (id: string) => {
    const updated = items.filter((i) => i.id !== id);
    updateCartState(updated);

    if (user?.id) {
      try {
        await fetch(`/api/cart?userId=${encodeURIComponent(user.id)}&productId=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
      } catch (e) {
        console.warn("Failed to sync remove from cart with DB", e);
      }
    }
  };

  const clearCart = () => {
    updateCartState([]);
  };

  const isInCart = (id: string) => {
    return items.some((i) => i.id === id);
  };

  const cartCount = items.length;
  const cartTotal = items.reduce((sum, item) => sum + (item.price || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
