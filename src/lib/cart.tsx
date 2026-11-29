import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartItem = {
  slug: string;
  product_slug: string;
  name: string;
  weight_kg: number;
  price_inr: number;
  qty: number;
  image: string;
};

type CartCtx = {
  items: CartItem[];
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  wishlist: string[];
  toggleWish: (slug: string) => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "brunda-cart-v1";
const WKEY = "brunda-wishlist-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
      const w = localStorage.getItem(WKEY);
      if (w) setWishlist(JSON.parse(w));
    } catch {}
  }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} }, [items]);
  useEffect(() => { try { localStorage.setItem(WKEY, JSON.stringify(wishlist)); } catch {} }, [wishlist]);

  const add: CartCtx["add"] = (item, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((p) => p.slug === item.slug);
      if (existing) return prev.map((p) => p.slug === item.slug ? { ...p, qty: p.qty + qty } : p);
      return [...prev, { ...item, qty }];
    });
  };
  const remove = (slug: string) => setItems((p) => p.filter((i) => i.slug !== slug));
  const setQty = (slug: string, qty: number) => setItems((p) => p.map((i) => i.slug === slug ? { ...i, qty: Math.max(1, qty) } : i));
  const clear = () => setItems([]);
  const toggleWish = (slug: string) => setWishlist((w) => w.includes(slug) ? w.filter((s) => s !== slug) : [...w, slug]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price_inr, 0);

  return <Ctx.Provider value={{ items, add, remove, setQty, clear, count, subtotal, wishlist, toggleWish }}>{children}</Ctx.Provider>;
}

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart must be inside CartProvider");
  return v;
}

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
