'use client';
import { useState } from 'react';
import { useCart } from './CartContext';

export default function ProductCard({ p }) {
  const { add } = useCart();
  const [size, setSize] = useState(p.sizes[0]);
  const [done, setDone] = useState(false);
  return (
    <div className="card product">
      <div className="thumb">{p.emoji}</div>
      <span className="tag">{p.category}</span>
      <h3>{p.name}</h3>
      <p className="muted">{p.description}</p>
      <div className="row">
        <strong className="price">${p.price}</strong>
        <select value={size} onChange={(e) => setSize(e.target.value)}>{p.sizes.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <button className="btn" onClick={() => { add(p, size); setDone(true); setTimeout(() => setDone(false), 1200); }}>
        {done ? 'Added ✓' : 'Add to Cart'}
      </button>
    </div>
  );
}
