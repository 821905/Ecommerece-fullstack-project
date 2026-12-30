'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { API } from '../lib';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [items, setItems] = useState([]);
  useEffect(() => { fetch(`${API}/api/products?limit=4`).then((r) => r.json()).then(setItems).catch(() => {}); }, []);
  return (
    <>
      <section className="hero">
        <div>
          <span className="tag">New Season</span>
          <h1>Wear it <em>bold.</em><br />Wear it Haroon.</h1>
          <p>Stylish, comfortable and affordable clothes for men, women and kids. Delivered to your door.</p>
          <div className="row">
            <Link href="/clothes" className="btn">Shop Now</Link>
            <Link href="/services" className="btn ghost">Our Services</Link>
          </div>
        </div>
        <div className="hero-art">👕</div>
      </section>
      <section className="section">
        <h2>Featured <em>Clothes</em></h2>
        <div className="grid">{items.length ? items.map((p) => <ProductCard key={p._id} p={p} />) : <p className="muted">Loading products...</p>}</div>
      </section>
      <section className="section strip">
        {[['🚚', 'Fast Delivery', '3-5 working days'], ['↩️', 'Easy Returns', '14 days'], ['💵', 'Cash on Delivery', 'Pay when it arrives']].map(([i, t, d]) => (
          <div key={t}><div className="big">{i}</div><h3>{t}</h3><p>{d}</p></div>
        ))}
      </section>
    </>
  );
}
