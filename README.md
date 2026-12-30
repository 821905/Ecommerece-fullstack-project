# Haroon Clothing Store (Next.js + Express + MongoDB)

## 1. Backend
```
cd backend
cp .env.example .env     # edit MONGO_URI if needed (local MongoDB or Atlas)
npm install
npm run dev              # http://localhost:5000  (adds 12 sample products on first run)
```
## 2. Frontend
```
cd frontend
cp .env.example .env.local
npm install
npm run dev              # http://localhost:3000
```
## Pages
Home, Services, Clothes, Cart (checkout), Contact + floating chatbot + black/white switch.

## Customize
- Delivery, returns, payment text for the chatbot: `STORE` object in `backend/server.js`
- Products: `seed` list in `backend/server.js` (delete the `products` collection to re-seed)
- Colors: CSS variables at the top of `frontend/app/globals.css`
