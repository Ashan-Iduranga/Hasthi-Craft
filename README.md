# Hasthi Crafts: CodeAlpha Task 1 (E-commerce Store)

An online store for **Hasthi Crafts**, an invented Sri Lankan handicrafts shop (not a real business).
Built for the CodeAlpha internship, Task 1.

**Stack**
- Frontend: React (Vite) + Tailwind CSS + React Router, in `client/`
- Backend: Node.js + Express.js, in `server/`
- Database: MongoDB with Mongoose
- Auth: JWT (Bearer token, 7 days) with bcrypt-hashed passwords

## Features
- Product listings with category filters, and a product details page
- Shopping cart (React Context + localStorage). When you log in, the cart is saved to your account,
  so it follows you to other devices
- Register / log in / log out with JWT
- Checkout with a delivery address and cash on delivery. The server checks prices and stock,
  and takes stock away safely (two buyers can't both get the last piece)
- My Orders list and an order details page

Delivery: LKR 450, free on orders of LKR 15,000 or more (`server/config/shipping.js`).

## Project structure

```
client/                React app (Vite)
  public/images/       placeholder.svg + products/ (your product photos go here)
  src/api/             fetch helpers for the Express API
  src/components/      Header, Footer, Layout, ProductCard, FormField, RequireAuth, ...
  src/context/         AuthContext (logged-in user), CartContext (cart + sync)
  src/hooks/           useFetch (loading/error states), useForm (form errors)
  src/pages/           Home, ProductDetails, Cart, Login, Register, Checkout, MyOrders, OrderDetails
server/
  config/              MongoDB connection, delivery charges
  models/              User, Product, Cart, Order
  controllers/         request handlers (products, auth, cart, orders)
  middleware/auth.js   protect: checks the login token
  routes/              /api routes
  seed/                sample products + seed script
  server.js            Express app
```

## Setup

You need Node.js 20+ and MongoDB (installed locally, or a free MongoDB Atlas cluster).

```bash
# 1. Install packages (root = server, client = React app)
npm install
npm install --prefix client

# 2. Create your .env from the example, then edit MONGODB_URI / JWT_SECRET if needed
cp .env.example .env

# 3. Add the 24 sample products to the database
npm run seed

# 4. Start the server (port 5000) and the React app (port 5173) together
npm run dev
```

Open http://localhost:5173. Vite forwards every `/api` request to Express on port 5000.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Runs the Express server (nodemon) and the React app (Vite) together |
| `npm run server` | Runs only the Express server, restarting on changes |
| `npm run client` | Runs only the React app |
| `npm run seed` | Deletes all products and inserts the 24 sample products |
| `npm run seed:destroy` | Deletes all products only |
| `npm run build` | Builds the React app into `client/dist` |
| `npm start` | Runs the server. With `NODE_ENV=production` it also serves `client/dist` |

### API

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Server and database status |
| GET | `/api/products` | All products. Optional `?category=masks` and `?featured=true` |
| GET | `/api/products/:slug` | One product, e.g. `/api/products/raksha-wooden-mask` |
| POST | `/api/auth/register` | `{ name, email, password }`: creates an account, returns `{ token, user }` |
| POST | `/api/auth/login` | `{ email, password }`: returns `{ token, user }` |
| GET | `/api/auth/me` | 🔒 The logged-in user |
| GET | `/api/cart` | 🔒 The saved cart |
| PUT | `/api/cart` | 🔒 `{ items: [{ product, quantity }] }`: replaces the saved cart |
| POST | `/api/orders` | 🔒 `{ items, shippingAddress }`: places a cash-on-delivery order |
| GET | `/api/orders/mine` | 🔒 Your orders, newest first |
| GET | `/api/orders/:id` | 🔒 One of your orders |

🔒 = send the token as `Authorization: Bearer <token>`.

Categories: `masks`, `batik-handloom`, `brassware`, `wood-lacquer`, `pottery-clay`, `gifts-spices`.

## Images still needed

The seed data points every product at `/images/products/<slug>.jpg`. These photos are **not added yet**.
Until they are, the site shows `client/public/images/placeholder.svg` instead.

Put each photo in `client/public/images/products/` with exactly this file name.
Suggested format: square, 800 × 800 px, JPG, under 200 KB. Use your own photos or ones you are
allowed to use (check the licence).

| # | File to add in `client/public/images/products/` | Product |
|---|---|---|
| 1 | `raksha-wooden-mask.jpg` | Raksha Wooden Mask |
| 2 | `kolam-dancer-mask.jpg` | Kolam Dancer Mask |
| 3 | `mini-wall-mask-set.jpg` | Mini Wall Mask Set (3) |
| 4 | `raksha-mask-keychain.jpg` | Raksha Mask Keychain |
| 5 | `batik-cotton-sarong.jpg` | Batik Cotton Sarong |
| 6 | `peacock-batik-wall-hanging.jpg` | Peacock Batik Wall Hanging |
| 7 | `handloom-cushion-covers.jpg` | Handloom Cushion Covers (Pair) |
| 8 | `handloom-table-runner.jpg` | Handloom Table Runner |
| 9 | `five-wick-pahana-oil-lamp.jpg` | Five-Wick Pahana Oil Lamp |
| 10 | `brass-elephant-figurine.jpg` | Brass Elephant Figurine |
| 11 | `engraved-brass-tray.jpg` | Engraved Brass Tray |
| 12 | `brass-temple-bell.jpg` | Brass Temple Bell |
| 13 | `kandyan-lacquerware-box.jpg` | Kandyan Lacquerware Box |
| 14 | `carved-wooden-elephant.jpg` | Carved Wooden Elephant |
| 15 | `jak-wood-serving-bowl.jpg` | Jak Wood Serving Bowl |
| 16 | `dumbara-woven-mat.jpg` | Dumbara Woven Mat |
| 17 | `clay-curry-pot.jpg` | Clay Curry Pot (Chatty) |
| 18 | `hand-painted-clay-vase.jpg` | Hand-Painted Clay Vase |
| 19 | `terracotta-oil-lamp-set.jpg` | Terracotta Oil Lamp Set (4) |
| 20 | `clay-water-jug-kalaya.jpg` | Clay Water Jug (Kalaya) |
| 21 | `ceylon-tea-gift-pack.jpg` | Ceylon Tea Gift Pack |
| 22 | `wooden-spice-box.jpg` | Wooden Spice Box |
| 23 | `coconut-shell-bowl-set.jpg` | Coconut Shell Bowl Set (2) |
| 24 | `palm-leaf-storage-basket.jpg` | Palm Leaf Storage Basket |
