'use client';
import { useState } from 'react';
import { API } from '../../lib';

export default function Contact() {
  const [f, setF] = useState({ name: '', email: '', message: '' });
  const [msg, setMsg] = useState(null);
  const submit = async (e) => {
    e.preventDefault(); setMsg(null);
    try {
      const r = await fetch(`${API}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setF({ name: '', email: '', message: '' });
      setMsg({ ok: true, t: 'Thank you! Your message was sent.' });
    } catch (err) { setMsg({ ok: false, t: err.message || 'Could not send message.' }); }
  };
  return (
    <section className="section">
      <h1>Contact <em>Us</em></h1>
      <p className="muted">Questions about an order or a product? Write to us, or ask the chat assistant (bottom right).</p>
      <form className="card form" onSubmit={submit}>
        <input required placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input required type="email" placeholder="Your email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <textarea required rows={5} placeholder="Your message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
        <button className="btn">Send Message</button>
        {msg && <p className={msg.ok ? 'note ok' : 'note bad'}>{msg.t}</p>}
      </form>
    </section>
  );
}
