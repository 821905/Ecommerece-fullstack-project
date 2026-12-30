'use client';
import Link from 'next/link';
import { useState } from 'react';
import { API } from '../../lib';
import { useCart } from '../../components/CartContext';

export default function Cart() {
  const { items, change, remove, clear, subtotal } = useCart();
  const [f, setF] = useState({ name: '', phone: '', address: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const delivery = subtotal > 100 || !subtotal ? 0 : 5;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      const r = await fetch(`${API}/api/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customer: f, items: items.map(({ productId, size, qty }) => ({ productId, size, qty })) }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      clear(); setF({ name: '', phone: '', address: '' });
      setMsg({ ok: true, t: `Order placed! Your total is $${d.total}. We will call you to confirm.` });
    } catch (err) { setMsg({ ok: false, t: err.message || 'Something went wrong.' }); }
    setBusy(false);
  };

  return (
    <section className="section">
      <h1>Your <em>Cart</em></h1>
      {msg && <p className={msg.ok ? 'note ok' : 'note bad'}>{msg.t}</p>}
      {!items.length ? <p className="muted">Your cart is empty. <Link className="link" href="/clothes">Go shopping →</Link></p> : (
        <div className="cart-grid">
          <div>
            {items.map((i) => (
              <div className="card cart-item" key={i.key}>
                <div className="thumb sm">{i.emoji}</div>
                <div style={{ flex: 1 }}><h3>{i.name}</h3><p className="muted">Size {i.size} · ${i.price}</p></div>
                <div className="qty"><button onClick={() => change(i.key, -1)}>−</button><span>{i.qty}</span><button onClick={() => change(i.key, 1)}>+</button></div>
                <strong>${i.price * i.qty}</strong>
                <button className="icon-btn" onClick={() => remove(i.key)} aria-label="Remove">🗑️</button>
              </div>
            ))}
          </div>
          <form className="card" onSubmit={submit}>
            <h3>Checkout</h3>
            <p className="muted">Subtotal: ${subtotal}<br />Delivery: {delivery ? `$${delivery}` : 'Free'}<br /><strong>Total: ${subtotal + delivery}</strong></p>
            <input required placeholder="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <input required placeholder="Phone number" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            <textarea required rows={3} placeholder="Delivery address" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
            <button className="btn" disabled={busy}>{busy ? 'Placing...' : 'Place Order (Cash on Delivery)'}</button>
          </form>
        </div>
      )}
    </section>
  );
}
