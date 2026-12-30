'use client';
import { useEffect, useRef, useState } from 'react';
import { API } from '../lib';

const quick = ['What do you sell?', 'Delivery info', 'Return policy', 'Cheapest items', 'How to order?'];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState([{ from: 'bot', text: 'Hi! I am the Haroon assistant. Ask me anything about this store.' }]);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, open]);

  const send = async (m) => {
    const message = (m ?? text).trim();
    if (!message || busy) return;
    setText(''); setBusy(true);
    setMsgs((p) => [...p, { from: 'me', text: message }]);
    try {
      const r = await fetch(`${API}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }) });
      const d = await r.json();
      setMsgs((p) => [...p, { from: 'bot', text: d.reply }]);
    } catch {
      setMsgs((p) => [...p, { from: 'bot', text: 'I cannot reach the server right now. Please try again later.' }]);
    }
    setBusy(false);
  };

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen(!open)} aria-label="Open chat">{open ? '✕' : '💬'}</button>
      {open && (
        <div className="chat">
          <div className="chat-head">Haroon Assistant</div>
          <div className="chat-body">
            {msgs.map((m, i) => <div key={i} className={'msg ' + m.from}>{m.text}</div>)}
            {busy && <div className="msg bot">Typing...</div>}
            <div ref={end} />
          </div>
          <div className="chips">{quick.map((q) => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>
          <div className="chat-input">
            <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Type your question..." />
            <button onClick={() => send()}>Send</button>
          </div>
        </div>
      )}
    </>
  );
}
