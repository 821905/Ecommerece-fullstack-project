import Link from 'next/link';

const cats = [['Men', '👔', 'Tees, hoodies, jeans and shirts.'], ['Women', '👗', 'Dresses, kurtis, abayas and trousers.'], ['Kids', '🎽', 'Comfortable sets and jackets.'], ['Accessories', '🧢', 'Caps, scarves and more.']];
const extras = [['🚚', 'Home Delivery', 'Free above $100, otherwise $5.'], ['↩️', '14-Day Returns', 'Unworn items with tags.'], ['💵', 'Cash on Delivery', 'No online payment needed.'], ['💬', 'Chat Support', 'Ask our assistant anytime.']];

export const metadata = { title: 'Services | Haroon' };

export default function Services() {
  return (
    <section className="section">
      <h1>Our <em>Services</em></h1>
      <p className="muted">Choose a clothing category to start shopping.</p>
      <div className="grid">
        {cats.map(([n, i, d]) => (
          <Link key={n} href={`/clothes?category=${n}`} className="card center">
            <div className="big">{i}</div><h3>{n}</h3><p className="muted">{d}</p><span className="link">Browse →</span>
          </Link>
        ))}
      </div>
      <h2 style={{ marginTop: 56 }}>Why shop with <em>us</em></h2>
      <div className="grid">
        {extras.map(([i, t, d]) => <div key={t} className="card center"><div className="big">{i}</div><h3>{t}</h3><p className="muted">{d}</p></div>)}
      </div>
    </section>
  );
}
