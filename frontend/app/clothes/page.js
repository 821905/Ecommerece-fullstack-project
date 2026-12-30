'use client';
import { useEffect, useState } from 'react';
import { API } from '../../lib';
import ProductCard from '../../components/ProductCard';

const cats = ['All', 'Men', 'Women', 'Kids', 'Accessories'];

export default function Clothes() {
  const [cat, setCat] = useState('All');
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('category');
    if (c && cats.includes(c)) setCat(c);
  }, []);
  useEffect(() => {
    setState('loading');
    fetch(`${API}/api/products?category=${cat}`).then((r) => r.json()).then((d) => { setItems(d); setState('ok'); }).catch(() => setState('error'));
  }, [cat]);

  return (
    <section className="section">
      <h1>All <em>Clothes</em></h1>
      <div className="chips-row">{cats.map((c) => <button key={c} className={c === cat ? 'chip on' : 'chip'} onClick={() => setCat(c)}>{c}</button>)}</div>
      {state === 'error' && <p className="muted">Could not load products. Is the backend running?</p>}
      {state === 'loading' && <p className="muted">Loading...</p>}
      <div className="grid">{items.map((p) => <ProductCard key={p._id} p={p} />)}</div>
    </section>
  );
}
