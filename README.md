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

## Product photos

All 24 products have a square JPG in `client/public/images/products/` (named `<slug>.jpg`), and the
home page banner is `client/public/images/hero.jpg`.

- 8 photos (the banner and 7 products) come from Wikimedia Commons under free licenses (CC0, CC BY,
  CC BY-SA). Their credits are on the site's **Photo credits** page (`/credits`, data in
  `client/src/data/photoCredits.js`).
- The rest were added by the project owner.

To replace a photo, save a square JPG (up to 800 × 800 px, under 200 KB) with the same file name.
If it comes from somewhere that requires credit, add it to `photoCredits.js`.
If a file is missing, the site shows `client/public/images/placeholder.svg`.
