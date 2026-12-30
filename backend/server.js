require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());

/* ---------- Models ---------- */
const Product = mongoose.model('Product', new mongoose.Schema({
  name: String, category: String, price: Number, emoji: String,
  sizes: [String], description: String,
}));
const Order = mongoose.model('Order', new mongoose.Schema({
  customer: { name: String, phone: String, address: String },
  items: [{ productId: String, name: String, price: Number, qty: Number, size: String }],
  total: Number, status: { type: String, default: 'Pending' },
}, { timestamps: true }));
const Message = mongoose.model('Message', new mongoose.Schema({
  name: String, email: String, message: String,
}, { timestamps: true }));

/* ---------- Store info (edit these; the chatbot reads them) ---------- */
const STORE = {
  name: 'Haroon',
  categories: ['Men', 'Women', 'Kids', 'Accessories'],
  delivery: 'Delivery takes 3-5 working days. Orders above $100 get free delivery, otherwise shipping is $5.',
  returns: 'You can return or exchange any item within 14 days if it is unworn and has its tags.',
  payment: 'Right now we accept Cash on Delivery. Online card payment is coming soon.',
  contact: 'Use the Contact page (name, email, message) and our team will reply by email.',
  pages: 'Home, Services, Clothes, Cart and Contact.',
  theme: 'Click the sun/moon button in the top menu to switch the whole website between white mode and black mode.',
};

const seed = [
  ['Classic Black Tee', 'Men', 18, '👕', 'Soft cotton t-shirt, everyday fit.'],
  ['Yellow Hoodie', 'Men', 45, '🧥', 'Warm fleece hoodie in bright yellow.'],
  ['Slim Fit Jeans', 'Men', 40, '👖', 'Stretch denim, slim cut.'],
  ['White Formal Shirt', 'Men', 32, '👔', 'Crisp shirt for office and events.'],
  ['Summer Dress', 'Women', 38, '👗', 'Light and breezy, yellow print.'],
  ['Black Abaya Set', 'Women', 55, '🥻', 'Elegant flowing set, premium fabric.'],
  ['Casual Kurti', 'Women', 28, '👚', 'Comfortable cotton kurti.'],
  ['High Waist Trousers', 'Women', 35, '👖', 'Smart look, all-day comfort.'],
  ['Kids Play Set', 'Kids', 22, '🎽', 'Tee and shorts set, easy to wash.'],
  ['Kids Winter Jacket', 'Kids', 30, '🧥', 'Warm padded jacket.'],
  ['Baseball Cap', 'Accessories', 12, '🧢', 'Adjustable cap, black and yellow.'],
  ['Wool Scarf', 'Accessories', 15, '🧣', 'Soft scarf for cold days.'],
].map(([name, category, price, emoji, description]) => ({
  name, category, price, emoji, description,
  sizes: category === 'Accessories' ? ['One Size'] : ['S', 'M', 'L', 'XL'],
}));

/* ---------- Routes ---------- */
app.get('/api/health', (_, res) => res.json({ ok: true }));

app.get('/api/categories', (_, res) => res.json(STORE.categories));

app.get('/api/products', async (req, res) => {
  try {
    const filter = req.query.category && req.query.category !== 'All' ? { category: req.query.category } : {};
    const limit = Number(req.query.limit) || 0;
    res.json(await Product.find(filter).limit(limit));
  } catch { res.status(500).json({ error: 'Could not load products' }); }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { customer, items } = req.body;
    if (!customer?.name || !customer?.phone || !customer?.address || !items?.length)
      return res.status(400).json({ error: 'Please fill all fields and add items to your cart.' });
    // Price is read from the database, never trusted from the browser
    const ids = items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: ids } });
    const lines = items.map((i) => {
      const p = products.find((x) => String(x._id) === i.productId);
      return p && { productId: i.productId, name: p.name, price: p.price, qty: Math.max(1, Number(i.qty) || 1), size: i.size };
    }).filter(Boolean);
    if (!lines.length) return res.status(400).json({ error: 'Invalid cart.' });
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const total = subtotal + (subtotal > 100 ? 0 : 5);
    const order = await Order.create({ customer, items: lines, total });
    res.status(201).json({ orderId: order._id, total });
  } catch { res.status(500).json({ error: 'Could not place order' }); }
});

app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'All fields are required.' });
  try { await Message.create({ name, email, message }); res.status(201).json({ ok: true }); }
  catch { res.status(500).json({ error: 'Could not send message' }); }
});

/* ---------- Chatbot (rule-based, uses live database data) ---------- */
const has = (t, words) => words.some((w) => t.includes(w));
const list = (ps) => ps.map((p) => `${p.emoji} ${p.name} - $${p.price}`).join('\n');

app.post('/api/chat', async (req, res) => {
  const t = String(req.body.message || '').toLowerCase().trim();
  let reply;
  try {
    const all = await Product.find();
    const byName = all.find((p) => t.includes(p.name.toLowerCase()));
    const cat = STORE.categories.find((c) => t.includes(c.toLowerCase()));
    const under = t.match(/(?:under|below|less than|within)\s*\$?(\d+)/);

    if (!t) reply = 'Please type your question.';
    else if (has(t, ['hello', 'hi', 'hey', 'salam', 'assalam'])) reply = `Hello! Welcome to ${STORE.name}. I can help with products, prices, delivery, returns, payment, contact and more. What would you like to know?`;
    else if (byName) reply = `${byName.emoji} ${byName.name} - $${byName.price}\n${byName.description}\nCategory: ${byName.category}. Sizes: ${byName.sizes.join(', ')}.`;
    else if (under) { const m = all.filter((p) => p.price <= Number(under[1])); reply = m.length ? `Items up to $${under[1]}:\n${list(m)}` : `No items found under $${under[1]}.`; }
    else if (has(t, ['cheap', 'lowest', 'budget'])) reply = `Our most affordable items:\n${list([...all].sort((a, b) => a.price - b.price).slice(0, 4))}`;
    else if (has(t, ['expensive', 'premium', 'luxury', 'highest'])) reply = `Our premium items:\n${list([...all].sort((a, b) => b.price - a.price).slice(0, 3))}`;
    else if (cat) reply = `${cat} collection:\n${list(all.filter((p) => p.category === cat))}\nOpen the Clothes page to order.`;
    else if (has(t, ['deliver', 'shipping', 'ship'])) reply = STORE.delivery;
    else if (has(t, ['return', 'refund', 'exchange'])) reply = STORE.returns;
    else if (has(t, ['pay', 'cash', 'card', 'cod'])) reply = STORE.payment;
    else if (has(t, ['contact', 'email', 'reach', 'support', 'help'])) reply = STORE.contact;
    else if (has(t, ['theme', 'dark', 'black', 'white', 'mode', 'color'])) reply = STORE.theme;
    else if (has(t, ['page', 'menu', 'navigate', 'website', 'site'])) reply = `This website has these pages: ${STORE.pages} Use the top menu to move between them.`;
    else if (has(t, ['order', 'cart', 'buy', 'checkout'])) reply = 'To order: open the Clothes page, choose a size, press "Add to Cart", then go to the Cart page, enter your name, phone and address, and press "Place Order".';
    else if (has(t, ['service', 'categories', 'category', 'collection', 'what do you sell', 'products'])) reply = `We sell clothes in these categories: ${STORE.categories.join(', ')}. We have ${all.length} products right now. Ask me about any category!`;
    else if (has(t, ['size'])) reply = 'Clothes come in S, M, L and XL. Accessories are One Size. You choose the size on each product card.';
    else if (has(t, ['who', 'about', 'haroon', 'logo'])) reply = `${STORE.name} is an online clothing store with bold yellow, black and white style, for men, women and kids.`;
    else if (has(t, ['thank'])) reply = 'You are welcome! Happy shopping.';
    else reply = 'Sorry, I did not understand that. Try asking about: products, prices, categories (Men, Women, Kids, Accessories), delivery, returns, payment, ordering, contact or dark mode.';
  } catch { reply = 'Sorry, something went wrong. Please try again.'; }
  res.json({ reply });
});

/* ---------- Start ---------- */
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/haroon-store')
  .then(async () => {
    if ((await Product.countDocuments()) === 0) { await Product.insertMany(seed); console.log('Sample products added'); }
    app.listen(process.env.PORT || 5000, () => console.log('API running on port ' + (process.env.PORT || 5000)));
  })
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
