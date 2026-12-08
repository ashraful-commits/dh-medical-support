'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartCtx = createContext(null);
const KEY = 'dh_cart_v1';

function load() {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => { setItems(load()); setReady(true); }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(items)); }, [items, ready]);

  const api = useMemo(() => ({
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal: items.reduce((s, i) => s + i.price * i.qty, 0),
    add(product, qty = 1) {
      setItems((prev) => {
        const id = product._id || product.id;
        const found = prev.find((i) => i.productId === id);
        if (found) return prev.map((i) => i.productId === id ? { ...i, qty: Math.min(99, i.qty + qty) } : i);
        return [...prev, { productId: id, name: product.name, price: Number(product.price) || 0, cover: product.cover || product.images?.[0] || '', qty: Math.max(1, qty), stock: product.stock ?? null }];
      });
    },
    setQty(productId, qty) {
      setItems((prev) => prev.map((i) => i.productId === productId ? { ...i, qty: Math.max(1, Math.min(99, Number(qty) || 1)) } : i));
    },
    remove(productId) { setItems((prev) => prev.filter((i) => i.productId !== productId)); },
    clear() { setItems([]); },
  }), [items]);

  return <CartCtx.Provider value={api}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
