'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem('cart') || '[]')); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem('cart', JSON.stringify(items)); } catch {} }, [items, ready]);

  const add = (p, size) => setItems((prev) => {
    const key = p._id + size;
    const found = prev.find((i) => i.key === key);
    return found ? prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      : [...prev, { key, productId: p._id, name: p.name, price: p.price, emoji: p.emoji, size, qty: 1 }];
  });
  const change = (key, d) => setItems((prev) => prev.map((i) => (i.key === key ? { ...i, qty: i.qty + d } : i)).filter((i) => i.qty > 0));
  const remove = (key) => setItems((prev) => prev.filter((i) => i.key !== key));
  const clear = () => setItems([]);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);

  return <Ctx.Provider value={{ items, add, change, remove, clear, count, subtotal }}>{children}</Ctx.Provider>;
}
