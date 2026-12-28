"use client";

import axiosInstance from "@/app/services/axiosInstance";
import type { CartItem, Product, Role, User } from "@/app/types/shop";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import axios from "axios";

interface AuthContextValue {
  user: User | null;
  authLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

interface ShopContextValue {
  cart: CartItem[];
  wishlist: Product[];
  storeLoading: boolean;
  cartCount: number;
  addToCart: (productId: string) => Promise<void>;
  setCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  refreshStore: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const ShopContext = createContext<ShopContextValue | null>(null);

function getMessage(error: unknown): string {
  if (axios.isAxiosError(error)) return error.response?.data?.message ?? "Could not reach the shop API.";
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [storeLoading, setStoreLoading] = useState(false);

  const refreshStore = useCallback(async () => {
    if (!user) {
      setCart([]);
      setWishlist([]);
      return;
    }
    setStoreLoading(true);
    try {
      const [cartResponse, wishlistResponse] = await Promise.all([
        axiosInstance.get<{ cart: { items: CartItem[] } }>("/cart"),
        axiosInstance.get<{ products: Product[] }>("/wishlist"),
      ]);
      setCart(cartResponse.data.cart.items ?? []);
      setWishlist(wishlistResponse.data.products ?? []);
    } catch (error) {
      console.error("Could not load your saved items:", getMessage(error));
    } finally {
      setStoreLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    axiosInstance.get<{ user: User }>("/auth/me")
      .then(({ data }) => { if (active) setUser(data.user); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setAuthLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!authLoading) void refreshStore();
  }, [authLoading, refreshStore]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data } = await axiosInstance.post<{ user: User }>("/auth/login", { email, password });
    setUser(data.user);
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { data } = await axiosInstance.post<{ user: User }>("/auth/register", { email, password });
    setUser(data.user);
  }, []);

  const signOut = useCallback(async () => {
    await axiosInstance.post("/auth/logout");
    setUser(null);
    setCart([]);
    setWishlist([]);
  }, []);

  const authValue = useMemo(() => ({ user, authLoading, signIn, signUp, signOut }), [user, authLoading, signIn, signUp, signOut]);
  const addToCart = useCallback(async (productId: string) => {
    await axiosInstance.post("/cart", { productId, quantity: 1 });
    await refreshStore();
  }, [refreshStore]);
  const setCartQuantity = useCallback(async (productId: string, quantity: number) => {
    await axiosInstance.patch(`/cart/${productId}`, { quantity });
    await refreshStore();
  }, [refreshStore]);
  const removeFromCart = useCallback(async (productId: string) => {
    await axiosInstance.delete(`/cart/${productId}`);
    await refreshStore();
  }, [refreshStore]);
  const toggleWishlist = useCallback(async (productId: string) => {
    const saved = wishlist.some((product) => product._id === productId);
    if (saved) await axiosInstance.delete(`/wishlist/${productId}`);
    else await axiosInstance.post("/wishlist", { productId });
    await refreshStore();
  }, [refreshStore, wishlist]);
  const removeFromWishlist = useCallback(async (productId: string) => {
    await axiosInstance.delete(`/wishlist/${productId}`);
    await refreshStore();
  }, [refreshStore]);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const shopValue = useMemo(() => ({ cart, wishlist, storeLoading, cartCount, addToCart, setCartQuantity, removeFromCart, toggleWishlist, removeFromWishlist, refreshStore }), [cart, wishlist, storeLoading, cartCount, addToCart, setCartQuantity, removeFromCart, toggleWishlist, removeFromWishlist, refreshStore]);

  return (
    <AuthContext.Provider value={authValue}>
      <ShopContext.Provider value={shopValue}>{children}</ShopContext.Provider>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside ShopProvider");
  return context;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider");
  return context;
}

export function isAdmin(role: Role | undefined): boolean {
  return role === "admin";
}
