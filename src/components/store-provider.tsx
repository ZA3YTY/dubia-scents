"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartItem } from "@/lib/cart-types";

type StoreContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  hydrated: boolean;
  cartOpen: boolean;
  searchOpen: boolean;
  finderOpen: boolean;
  wishlist: number[];
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setFinderOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: number, size: string) => void;
  updateQuantity: (productId: number, size: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedCart = localStorage.getItem("ds-cart");
        const savedWishlist = localStorage.getItem("ds-wishlist");
        if (savedCart) setItems(JSON.parse(savedCart));
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      } catch {
        localStorage.removeItem("ds-cart");
        localStorage.removeItem("ds-wishlist");
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem("ds-cart", JSON.stringify(items));
  }, [items, hydrated]);

  useEffect(() => {
    if (hydrated) localStorage.setItem("ds-wishlist", JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    document.body.style.overflow = cartOpen || searchOpen || finderOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [cartOpen, searchOpen, finderOpen]);

  const addItem = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((entry) => entry.productId === item.productId && entry.size === item.size);
      if (existing) {
        return current.map((entry) => entry === existing
          ? { ...entry, quantity: Math.min(entry.quantity + quantity, 10) }
          : entry);
      }
      return [...current, { ...item, quantity }];
    });
    setCartOpen(true);
  }, []);

  const removeItem = useCallback((productId: number, size: string) => {
    setItems((current) => current.filter((item) => !(item.productId === productId && item.size === size)));
  }, []);

  const updateQuantity = useCallback((productId: number, size: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((current) => current.map((item) => item.productId === productId && item.size === size
      ? { ...item, quantity: Math.min(quantity, 10) }
      : item));
  }, []);

  const toggleWishlist = useCallback((productId: number) => {
    setWishlist((current) => current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId]);
  }, []);

  const value = useMemo<StoreContextValue>(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    hydrated,
    cartOpen,
    searchOpen,
    finderOpen,
    wishlist,
    setCartOpen,
    setSearchOpen,
    setFinderOpen,
    addItem,
    removeItem,
    updateQuantity,
    clearCart: () => setItems([]),
    toggleWishlist,
  }), [items, hydrated, cartOpen, searchOpen, finderOpen, wishlist, addItem, removeItem, updateQuantity, toggleWishlist]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
