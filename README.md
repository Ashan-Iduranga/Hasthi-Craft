# Hasthi Crafts: CodeAlpha Task 1 (E-commerce Store)

An online store for **Hasthi Crafts**, an invented Sri Lankan handicrafts shop (not a real business).
Built for the CodeAlpha internship, Task 1.

**Live demo:** [hasthi-crafts.vercel.app](https://hasthi-crafts.vercel.app)

![Home page](docs/screenshots/home.png)

| Shop on a phone | Order tracking | PDF invoice |
|---|---|---|
| ![Shop on a phone, grid view](docs/screenshots/shop-phone.png) | ![Order page with the tracker](docs/screenshots/order-tracking.png) | ![Invoice PDF](docs/screenshots/invoice.png) |

![Admin dashboard with stock alerts](docs/screenshots/admin-dashboard.png)

**Stack**
- Frontend: React 19 (Vite) + Tailwind CSS 4 + React Router, in `client/`
- Backend: Node.js + Express 5, in `server/`
- Database: MongoDB with Mongoose
- Auth: JWT (Bearer token, 7 days) with bcrypt-hashed passwords

## Features

**Shopping**
- Home page with the crafts, the shop's story and the full collection
- Category filters, a **sort menu** (featured, price, rating, newest) and a **Grid / List switch**
  (two columns on phones; your choice is remembered)
- Search, product pages with a photo zoom, and "You may also like"
- Cart drawer and cart page (React Context + localStorage). When you log in, the cart is saved to your
  account, so it follows you to other devices
- **Pop-up notes** (Sonner) for things like logging in and out, a session running out, and saving to
  the wishlist

**Accounts**
- Register / log in / log out with JWT
- **Forgot password**: a 6-digit code is emailed (with Resend). It works for 10 minutes, once, and
  for 5 tries. The right code sets a new password and logs you in (other devices are logged out)
- **Your account** (`/account`): change your name and email (a new email needs your current
  password), change your password, and keep up to 5 delivery addresses
- **Wishlist with private notes**: a heart on every product saves it to your account; the Wishlist
  page shows price and stock, adds to the cart, removes with Undo, and keeps a private note per piece

**Orders**
- Checkout with a delivery address and cash on delivery. The server checks prices and stock, and
  takes stock away safely (two buyers can't both get the last piece)
- **Order tracking**: each order page shows Order received → Being packed → On the way → Delivered,
  with the date and time of every step
- **Cancel an order** yourself while it is still "Order received" (the pieces go back into stock)
- **PDF invoice** download from the order page and My orders (made on the server with PDFKit)
- **Emails** (Resend): an order confirmation **with the PDF invoice attached**, and an email when the
  order is delivered or cancelled
- **Product reviews**: 1–5 stars with a title and comment; edit or delete your own; a "Bought this"
  badge for buyers; filter by stars; admins can remove any review

**Admin panel** (`/admin`, admin accounts only)
- Dashboard: sales, orders waiting to be packed, recent orders, and **stock alerts** (a banner when
  products are sold out or have 5 or fewer left, and a count badge on the Products tab)
- Products: add, edit, search, filter (in the shop, archived, low stock, sold out), archive (hidden
  from the shop but kept for old orders), restore, and delete (only if never ordered)
- Orders: filter by status, view any order, download its invoice, move it pending → processing →
  shipped → delivered, or cancel it (the items go back into stock)

Delivery: LKR 450, free on orders of LKR 15,000 or more (`server/config/shipping.js`).

## Project structure

```
client/                React app (Vite)
  public/images/       product photos, home banner, story photos, placeholder.svg
  src/api/             fetch helpers for the Express API
  src/components/      Header, Footer, ProductCard, OrderTracker, InvoiceButton, ...
    cart/  product/  search/  shop/  reviews/  wishlist/
  src/context/         AuthContext, CartContext (cart + sync), CartUIContext, WishlistContext
  src/hooks/           useFetch (loading/error states), useForm, useActiveSection
  src/pages/           Home, ProductDetails, Cart, Checkout, MyOrders, OrderDetails, Account, ...
  src/pages/admin/     Dashboard, Products, ProductForm, Orders, OrderDetail (loaded only for admins)
server/
  config/              MongoDB connection, delivery charges, order status steps, low-stock limit
  models/              User, Product, Cart, Order, Review, WishlistItem, ResetCode
  controllers/         request handlers (products, auth, password reset, cart, orders, reviews, ...)
  middleware/          auth.js (checks the login token), admin.js (admins only), rateLimits.js
  utils/invoicePdf.js  draws the PDF invoice (invoiceArt.js holds its decorations)
  utils/orderEmails.js order confirmation / delivered / cancelled emails
  utils/mailer.js      sends email with Resend (or prints it in the console while developing)
  utils/address.js     checks a delivery address (used by checkout and saved addresses)
  scripts/             makeAdmin.js (admin role), syncRatings.js (recalculate ratings)
  routes/              /api routes
  seed/                sample products + seed script
  utils/background.js  runs emails after the reply (kept alive on Vercel with waitUntil)
  app.js               Express app: security headers, routes, error handler
  server.js            starts app.js on a port (local and Render)
api/index.js           hands app.js to Vercel as a function
docs/screenshots/      images used in this README
vercel.json            settings for deploying on Vercel
render.yaml            settings for deploying on Render (the other option)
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

### Sending email

Emails (password reset codes, order confirmations with the invoice, delivered and cancelled notices)
are sent with [Resend](https://resend.com) (free plan, 100 emails a day).

1. Sign up at resend.com and create an API key (**API Keys** → **Create API key**, "Sending access").
2. Put it in `.env` as `RESEND_API_KEY=re_...` and restart the server.
3. Without your own domain, keep `MAIL_FROM` as `onboarding@resend.dev`. Resend then only delivers to
   the email address you signed up with, which is fine for testing. To email any customer, verify a
   domain in Resend (**Domains**) and set `MAIL_FROM=Hasthi Crafts <shop@your-domain.com>`.
4. Set `SITE_URL` to the site's address (e.g. `http://localhost:5173`), used for the "View your
   order" button in emails.

Without `RESEND_API_KEY`, nothing is sent. While developing, the email (with any code) is printed in
the server console; in production only its subject is logged.

### Making an admin

Sign up on the site, then give that account the admin role:

```bash
npm run make-admin -- you@example.com
```

Log in again (or reload) and **Shop admin** appears in the account menu (on phones, in the ☰ menu).
To turn an admin back into a customer: `npm run make-admin -- you@example.com --remove`.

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

## Deploying (free): MongoDB Atlas + Vercel

The live site runs on Vercel's free Hobby plan: Vercel's CDN serves the built React app, and every
`/api` request goes to one Vercel Function running the Express app (`api/index.js`). The database is
a free MongoDB Atlas cluster. `render.yaml` is kept as a second option (a Render web service, below).

**1. Database (MongoDB Atlas)**
1. Create a free **M0** cluster at mongodb.com/atlas.
2. **Database Access**: add a user just for this app with a strong password and the
   "Read and write to any database" role.
3. **Network Access**: add `0.0.0.0/0` (free Vercel and Render plans have no fixed IP address).
4. **Connect** → **Drivers**: copy the connection string, put in the password, and add the database
   name before the `?`: `mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/hasthi_crafts?...`

**2a. Vercel (used for the live site)**
1. Push this repo to GitHub, then in Vercel: **Add New** → **Project** → import the repo. `vercel.json`
   holds the build settings, the `/api` routing and the security headers, so leave the defaults.
2. **Settings** → **Environment Variables** (Production):
   - `MONGODB_URI`: the Atlas string from step 1
   - `JWT_SECRET`: 32+ random characters, e.g. from
     `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`
   - `NODE_ENV`: `production`, `JWT_EXPIRES_IN`: `7d`
   - `SITE_URL`: the Vercel address, e.g. `https://hasthi-crafts.vercel.app`
   - `MAIL_FROM` and `RESEND_API_KEY`: optional; leave the key out to send no emails
3. Redeploy, then open `https://<your-app>.vercel.app/api/health`: it should say `"db":"connected"`.

Login rate limits are counted per server instance, so on Vercel they are looser than on one server.

**2b. Or Render**
1. Push this repo to GitHub.
2. In Render: **New** → **Blueprint** → pick the repo. Render reads `render.yaml`, makes a random
   `JWT_SECRET`, and asks for:
   - `MONGODB_URI`: the Atlas string from step 1
   - `SITE_URL`: the Render address, e.g. `https://hasthi-crafts.onrender.com` (you can fill it in
     after the first deploy shows the address)
   - `RESEND_API_KEY`: optional; leave empty to send no emails
3. Wait for the deploy, then open `https://<your-app>.onrender.com/api/health`: it should say
   `"db":"connected"`.

**3. Products and an admin account**

From your computer, point the scripts at Atlas once (this doesn't change your `.env`):

```bash
# macOS / Linux / Git Bash
MONGODB_URI="<your Atlas string>" npm run seed
# then sign up on the live site, and:
MONGODB_URI="<your Atlas string>" npm run make-admin -- you@example.com
```

```powershell
# Windows PowerShell
$env:MONGODB_URI = "<your Atlas string>"; npm run seed
$env:MONGODB_URI = "<your Atlas string>"; npm run make-admin -- you@example.com
Remove-Item Env:MONGODB_URI   # back to the .env database
```

Use a strong password for the admin account on the live site.

## Security

- Passwords are hashed with bcrypt; reset codes are stored only as a hash, work once, for 10 minutes
  and 5 tries (each try is counted in one database step, so guesses sent all at once can't get more)
- Login, sign-up and password-reset routes are rate limited per IP address (`server/middleware/rateLimits.js`)
- Security headers with Helmet, including a Content Security Policy (only the site's own scripts run)
- In production the server refuses to start with a weak or example `JWT_SECRET`
- "Forgot password" answers the same way whether or not an email has an account
- Every order, invoice, review, wishlist item and address is checked to belong to the logged-in user;
  prices and stock always come from the database, never from the browser

## API

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Server and database status |
| GET | `/api/products` | Products. Optional `?category=masks`, `?featured=true`, `?q=`, `?sort=`, `?limit=` |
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
| POST | `/api/orders` | 🔒 `{ items, shippingAddress }`: places a cash-on-delivery order (and emails the invoice) |
| GET | `/api/orders/mine` | 🔒 Your orders, newest first |
| GET | `/api/orders/:id` | 🔒 One of your orders, with its `statusHistory` |
| GET | `/api/orders/:id/invoice` | 🔒 Your order's PDF invoice (download) |
| POST | `/api/orders/:id/cancel` | 🔒 Cancels your order while it is still pending (otherwise 409); restocks the items |
| GET | `/api/products/:slug/reviews` | Reviews (newest first) and `summary: { average, count, breakdown }` |
| POST | `/api/products/:slug/reviews` | 🔒 `{ rating, title?, comment }` adds your review (one per product, otherwise 409) |
| PATCH | `/api/reviews/:id` | 🔒 Changes your own review |
| DELETE | `/api/reviews/:id` | 🔒 Deletes your own review (admins can delete any) |
| GET | `/api/wishlist` | 🔒 Your saved products (newest first) with their notes |
| POST | `/api/wishlist` | 🔒 `{ productId, note? }` saves a product (saving it again is fine) |
| PATCH | `/api/wishlist/:productId` | 🔒 `{ note }` changes the note (empty removes it) |
| DELETE | `/api/wishlist/:productId` | 🔒 Takes a product off your list |
| GET | `/api/admin/summary` | 🛠 Dashboard numbers, including low-stock and sold-out counts |
| GET | `/api/admin/stock-alerts` | 🛠 `{ low, soldOut, limit }` for the Products tab badge |
| GET | `/api/admin/products` | 🛠 All products. Optional `?status=active\|archived\|low\|soldout` and `?q=` |
| POST | `/api/admin/products` | 🛠 Adds a product (the slug is made from the name) |
| GET | `/api/admin/products/:id` | 🛠 One product |
| PATCH | `/api/admin/products/:id` | 🛠 Changes any fields. `{ isActive: false }` archives, `true` restores |
| DELETE | `/api/admin/products/:id` | 🛠 Deletes a product that was never ordered (otherwise 409) |
| GET | `/api/admin/orders` | 🛠 All orders, 20 per page. Optional `?status=` and `?page=` |
| GET | `/api/admin/orders/:id` | 🛠 Any order, with the customer's name and email |
| GET | `/api/admin/orders/:id/invoice` | 🛠 Any order's PDF invoice |
| PATCH | `/api/admin/orders/:id/status` | 🛠 `{ status }`: next step only; cancelling restocks the items |

🔒 = send the token as `Authorization: Bearer <token>`. Tokens carry a version number: changing the
password raises it, so tokens made before the change answer 401.
🛠 = admin only: the token must belong to an account with the admin role (otherwise 403).

Categories: `masks`, `batik-handloom`, `brassware`, `wood-lacquer`, `pottery-clay`, `gifts-spices`.

## Packages

Free, open-source packages beyond React, Express and Mongoose:

| Package | Used for |
|---|---|
| `pdfkit` | Drawing the PDF invoice on the server. Pinned to 0.20.2: newer versions load ES-module-only packages with `require()`, which Vercel Functions refuse |
| `@fontsource/gilda-display`, `@fontsource/jost`, `@fontsource/pinyon-script` | Fonts inside the invoice |
| `resend` | Sending email |
| `helmet`, `express-rate-limit` | Security headers and login/reset rate limits |
| `bcryptjs`, `jsonwebtoken` | Password hashing and login tokens |
| `sonner` | Pop-up notes in the browser |
| `motion` | Animations (menus, cart drawer, page sections) |

The site's own fonts (Newsreader and Cabin) load from Google Fonts.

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
