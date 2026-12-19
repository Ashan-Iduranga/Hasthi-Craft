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
- **Forgot password**: a 6-digit code is emailed (with Resend); it works for 10 minutes, once,
  and for 5 tries. The right code sets a new password and logs you in (other devices are logged out)
- Checkout with a delivery address and cash on delivery. The server checks prices and stock,
  and takes stock away safely (two buyers can't both get the last piece)
- My Orders list and an order details page
- **Product reviews**: logged-in customers rate a product (1–5 stars) and write a review, then edit
  or delete it. The average, the review count and the "5 star … 1 star" bars update straight away.
  One review per customer per product; buyers get a "Bought this" badge; reviews can be filtered
  by stars; admins can remove any review
- **Wishlist with private notes**: a heart on every product saves it to your account (so it follows
  you to other devices). The Wishlist page shows price and stock, adds to the cart, removes with
  Undo, and lets you write a private note on each piece (e.g. "for Amma's birthday")
- **Your account** (`/account`): change your name and email (a new email needs your current
  password), change your password (this logs out your other devices), and keep up to 5 delivery
  addresses. Checkout lets you pick a saved address or type a new one and save it for next time
- **Admin panel** (`/admin`, admin accounts only):
  - Dashboard: sales, orders waiting to be packed, low-stock products, recent orders
  - Products: add, edit, search, archive (soft delete: hidden from the shop, kept for old orders),
    restore, and delete (only if never ordered)
  - Orders: filter by status, view any order, move it pending → processing → shipped → delivered,
    or cancel it (the items go back into stock)

Delivery: LKR 450, free on orders of LKR 15,000 or more (`server/config/shipping.js`).

## Project structure

```
client/                React app (Vite)
  public/images/       placeholder.svg + products/ (your product photos go here)
  src/api/             fetch helpers for the Express API
  src/components/      Header, Footer, Layout, ProductCard, FormField, AddressFields, RequireAuth, ...
  src/context/         AuthContext (logged-in user), CartContext (cart + sync), WishlistContext
  src/hooks/           useFetch (loading/error states), useForm (form errors)
  src/pages/           Home, ProductDetails, Cart, Wishlist, Login, Register, Checkout, MyOrders, OrderDetails
  src/pages/admin/     Dashboard, Products, ProductForm, Orders, OrderDetail (loaded only for admins)
server/
  config/              MongoDB connection, delivery charges, order status steps
  models/              User, Product, Cart, Order
  controllers/         request handlers (products, auth, cart, orders, reviews, wishlist, admin)
  utils/ratings.js     works out a product's average rating and star counts from its reviews
  utils/address.js     checks a delivery address (used by checkout and saved addresses)
  utils/mailer.js      sends email with Resend (or prints it in the console when no API key is set)
  middleware/          auth.js (protect: checks the login token), admin.js (adminOnly)
  scripts/             makeAdmin.js (admin role), syncRatings.js (recalculate ratings)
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

### Sending email (forgot password)

Emails are sent with [Resend](https://resend.com) (free plan, 100 emails a day).

1. Sign up at resend.com and create an API key (**API Keys** → **Create API key**, "Sending access").
2. Put it in `.env` as `RESEND_API_KEY=re_...` and restart the server.
3. Without your own domain, keep `MAIL_FROM` as `onboarding@resend.dev`. Resend then only delivers to
   the email address you signed up with, which is fine for testing. To email any customer, verify a
   domain in Resend (**Domains**) and set `MAIL_FROM=Hasthi Crafts <shop@your-domain.com>`.

Without `RESEND_API_KEY`, nothing is sent: the email (with the code) is printed in the server console.

### Making an admin

Sign up on the site, then give that account the admin role:

```bash
npm run make-admin -- you@example.com
```

Log in again (or reload) and an **Admin** link appears in the header. To turn an admin back into a
customer: `npm run make-admin -- you@example.com --remove`.

Note: `npm run seed` replaces **all** products, including ones you added or edited in the admin panel,
and deletes all reviews and wishlist items.

### Upgrading an existing database to reviews

Products used to have made-up ratings in the seed. Run `npm run seed` (fresh start, no ratings) or
`npm run sync-ratings` (keeps your products and works out each rating from the real reviews).

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Runs the Express server (nodemon) and the React app (Vite) together |
| `npm run server` | Runs only the Express server, restarting on changes |
| `npm run client` | Runs only the React app |
| `npm run seed` | Deletes all products and inserts the 24 sample products |
| `npm run seed:destroy` | Deletes all products only |
| `npm run make-admin -- <email>` | Gives an account the admin role (`--remove` takes it away) |
| `npm run sync-ratings` | Recalculates every product's rating and review count from its reviews |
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
| POST | `/api/auth/forgot-password` | `{ email }`: emails a 6-digit code. Same answer whether or not the email has an account |
| POST | `/api/auth/reset-password` | `{ email, code, newPassword }`: returns `{ token, user }`; older tokens stop working |
| PATCH | `/api/profile` | 🔒 `{ name?, email?, currentPassword? }` (a new email needs `currentPassword`) |
| PUT | `/api/profile/password` | 🔒 `{ currentPassword, newPassword }`: returns a new token; older tokens stop working |
| GET | `/api/profile/addresses` | 🔒 Your saved addresses (the default first) |
| POST | `/api/profile/addresses` | 🔒 `{ label?, fullName, line1, city, postalCode, phone, isDefault? }` (up to 5) |
| PATCH | `/api/profile/addresses/:id` | 🔒 Changes an address, or `{ isDefault: true }` to use it first |
| DELETE | `/api/profile/addresses/:id` | 🔒 Deletes an address (the next one becomes the default) |
| GET | `/api/cart` | 🔒 The saved cart |
| PUT | `/api/cart` | 🔒 `{ items: [{ product, quantity }] }`: replaces the saved cart |
| POST | `/api/orders` | 🔒 `{ items, shippingAddress }`: places a cash-on-delivery order |
| GET | `/api/orders/mine` | 🔒 Your orders, newest first |
| GET | `/api/orders/:id` | 🔒 One of your orders |

| GET | `/api/products/:slug/reviews` | Reviews (newest first) and `summary: { average, count, breakdown }` |
| POST | `/api/products/:slug/reviews` | 🔒 `{ rating, title?, comment }` adds your review (one per product, otherwise 409) |
| PATCH | `/api/reviews/:id` | 🔒 Changes your own review |
| DELETE | `/api/reviews/:id` | 🔒 Deletes your own review (admins can delete any) |
| GET | `/api/wishlist` | 🔒 Your saved products (newest first) with their notes |
| POST | `/api/wishlist` | 🔒 `{ productId, note? }` saves a product (saving it again is fine) |
| PATCH | `/api/wishlist/:productId` | 🔒 `{ note }` changes the note (empty removes it) |
| DELETE | `/api/wishlist/:productId` | 🔒 Takes a product off your list |
| GET | `/api/admin/summary` | 🛠 Dashboard numbers |
| GET | `/api/admin/products` | 🛠 All products, including archived. Optional `?status=active\|archived` and `?q=` |
| POST | `/api/admin/products` | 🛠 Adds a product (the slug is made from the name) |
| GET | `/api/admin/products/:id` | 🛠 One product |
| PATCH | `/api/admin/products/:id` | 🛠 Changes any fields. `{ isActive: false }` archives, `true` restores |
| DELETE | `/api/admin/products/:id` | 🛠 Deletes a product that was never ordered (otherwise 409) |
| GET | `/api/admin/orders` | 🛠 All orders, 20 per page. Optional `?status=` and `?page=` |
| GET | `/api/admin/orders/:id` | 🛠 Any order, with the customer's name and email |
| PATCH | `/api/admin/orders/:id/status` | 🛠 `{ status }`: next step only; cancelling restocks the items |

🔒 = send the token as `Authorization: Bearer <token>`. Tokens carry a version number: changing the
password raises it, so tokens made before the change answer 401.
🛠 = admin only: the token must belong to an account with the admin role (otherwise 403).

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
