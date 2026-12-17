# BuyBazaar — Project Documentation & Interview Preparation Guide

> A complete reference covering what **BuyBazaar** does, every **language, framework, and concept** used inside it, how the frontend and backend connect, and how to explain this project confidently in technical interviews.

---

## 1. Project Summary (30-Second Interview Pitch)

> **"BuyBazaar is a full-stack e-commerce web application built specifically for tech gadgets—mobiles, TWS earbuds, tablets, wired headphones, power banks, cables, and adapters. The frontend is built with React 19, Vite, React Router, Context API, Fetch API, and Tailwind CSS v4 with a centralized CSS-variable theme system. The backend is a Node.js and Express 5 REST API connected to a MySQL 8 database with normalized tables for users, products, orders, and order items. It also includes an Admin Dashboard for full product CRUD and live order status tracking (`Processing` → `Packed` → `Shipped` → `Delivered`), plus automatic `localStorage` fallback so the storefront keeps working smoothly even when the backend server is offline."**

---

## 2. Languages, Technologies & Tools Used

### Languages
| Language | Where It Is Used |
| :--- | :--- |
| **JavaScript (ES6+ Modules)** | All React UI components, hooks, contexts, API service wrappers (`src/`), and Node.js backend (`server/`) |
| **HTML5** | Root shell ([`index.html`](index.html)) and semantic JSX tags (`<header>`, `<nav>`, `<main>`, `<aside>`, `<article>`, `<footer>`) |
| **CSS3** | Theme variables, Tailwind CSS v4 integration, custom button classes (`.btn-primary`, `.btn-secondary`, `.btn-offer`), and CSS keyframe animations ([`src/index.css`](src/index.css)) |
| **SQL (MySQL 8.0)** | Database schema, foreign key relationships, seed accounts, and parameterized CRUD queries ([`server/schema.sql`](server/schema.sql), [`server/server.js`](server/server.js)) |

### Frontend Stack (`package.json`)
| Technology | Version | Purpose in BuyBazaar |
| :--- | :--- | :--- |
| **React** | `^19.1.0` | Component-based UI rendering (`useState`, `useEffect`, `useContext`, `useRef`) |
| **React DOM** | `^19.1.0` | Mounting React tree into `#root` |
| **React Router DOM** | `^7.6.0` | Client-side routing (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `Link`, `useNavigate`, `useParams`, `useSearchParams`, `useLocation`) |
| **Vite** | `^6.3.5` | Fast dev server, HMR, Wi-Fi host exposure (`--host`), and `/api` proxy to Express |
| **Tailwind CSS & `@tailwindcss/vite`** | `^4.1.7` | Utility-first responsive styling, dark mode (`@custom-variant dark`), and CSS variable mapping via `@theme inline` |
| **Lucide React** | `^0.511.0` | Clean SVG icons across Navbar, cards, filters, checkout, and Admin Dashboard |
| **Fetch API** | Built-in Browser API | HTTP `GET`, `POST`, `PUT`, `DELETE` calls using `async/await` & `try/catch` (no Axios used) |

### Backend & Database Stack (`server/package.json`)
| Technology | Version | Purpose in BuyBazaar |
| :--- | :--- | :--- |
| **Node.js** | ES Modules (`"type": "module"`) | JavaScript runtime for the API server and built-in `node:crypto` password hashing |
| **Express** | `^5.1.0` | RESTful HTTP server and route handlers (`/api/auth/*`, `/api/products/*`, `/api/orders/*`, `/api/health`) |
| **mysql2 (`mysql2/promise`)** | `^3.14.1` | Promise-based MySQL connection pool, parameterized queries, and transaction support |
| **cors** | `^2.8.5` | Enables Cross-Origin Resource Sharing between frontend and backend |
| **dotenv** | `^16.5.0` | Loads database credentials and `PORT` cleanly from `server/.env` |

---

## 3. Project Architecture & File Responsibilities

```text
buybazaar/
├── index.html                   # Entry HTML + Google Fonts (Roboto)
├── vite.config.js               # Vite React + Tailwind plugins & /api -> localhost:5000 proxy
├── public/images/               # Local gadget product images
├── server/
│   ├── schema.sql               # MySQL DB creation (buybazaar_db) + 4 tables + seed users
│   ├── db.js                    # mysql2 connection pool using .env settings
│   └── server.js                # Express 5 REST API (Auth, Orders, Product CRUD, Health check)
└── src/
    ├── index.css                # Centralized CSS theme variables (:root / .dark / @theme inline) + button classes
    ├── App.jsx                  # Root providers + BrowserRouter routes
    ├── data/latestProducts.js   # Curated 2026 gadgets catalog in INR
    ├── hooks/useProducts.js     # Custom hook to fetch products & categories with loading/error/retry state
    ├── utils/helpers.js         # Currency formatting (INR), discount calc, category mapping, normalization
    ├── services/
    │   ├── productApi.js        # Combines MySQL Admin + Latest 2026 + DummyJSON gadget APIs
    │   ├── adminApi.js          # GET, POST, PUT, DELETE product operations (+ offline fallback)
    │   └── orderApi.js          # Create orders, list orders, update order status (+ offline fallback)
    ├── context/
    │   ├── AuthContext.jsx      # User session, login, register, profile update, role flag (isAdmin)
    │   ├── CartContext.jsx      # Cart items, add/remove/qty, free shipping threshold (₹999), localStorage sync
    │   ├── WishlistContext.jsx  # Saved items persisted in localStorage
    │   ├── ThemeContext.jsx     # Light / Dark mode toggle
    │   └── ToastContext.jsx     # Top popup notifications
    ├── components/              # Reusable UI pieces (Navbar, Footer, ProductCard, SearchBar, CartItem, Loader, Toast)
    ├── pages/                   # Route screens (Home, Shop, ProductDetails, Cart, Wishlist, Checkout, OrderSuccess, Login, Register, Profile, MyOrders)
    └── admin/                   # Admin Console (AdminDashboard, ProductManagement, ProductForm, OrderManagement)
```

---

## 4. Core Concepts Used (And Why Each Was Chosen)

### A. Frontend React & JavaScript Concepts
1. **Component Reusability & Separation of Concerns**
   - UI widgets (`ProductCard`, `CategoryCard`, `ProductGrid`, `CartItem`, `SearchBar`, `Loader`, `Toast`) are separated from full screens (`pages/`) and API logic (`services/`).
   - **Why:** Changing a card layout updates Home, Shop, and related sections in one place.
2. **React Context API (`AuthContext`, `CartContext`, `WishlistContext`, `ThemeContext`, `ToastContext`)**
   - Global state is wrapped cleanly at the root in [`src/App.jsx`](src/App.jsx) using custom consumer hooks like `useCart()`.
   - **Why:** Avoids prop drilling (`Navbar` cart badge, `ProductCard` add button, `Cart` summary, and `Checkout` all read the same cart state) without needing heavy Redux boilerplate.
3. **Custom Hook (`useProducts`)**
   - Encapsulates `loading`, `error`, `products`, `categories`, and a `retry()` function using `Promise.all([fetchProducts(), fetchCategories()])`.
   - **Why:** Keeps `Home.jsx` and `Shop.jsx` clean and avoids duplicating loading/error logic.
4. **React Router DOM (Dynamic Routes + URL Query Strings)**
   - Dynamic parameter route `/product/:id` (`useParams`), query string filtering `/shop?category=mobiles&search=Apple&sort=discount-desc` (`useSearchParams`), and post-checkout navigation passing order state via `navigate('/order-success', { state: { order } })`.
5. **Debounced Live Search (`SearchBar.jsx`)**
   - Uses `setTimeout(..., 300)` inside `useEffect` with cleanup (`clearTimeout`) and outside-click detection using `useRef`.
   - **Why:** Prevents triggering product searches on every single keystroke until the user pauses for 300ms.
6. **Data Normalization & `Intl.NumberFormat`**
   - [`src/utils/helpers.js`](src/utils/helpers.js) normalizes three product sources (MySQL Admin, `LATEST_PRODUCTS`, and DummyJSON) into one consistent object shape (`id`, `title`, `price`, `discountPercentage`, `category`, `rating`, `stock`, `thumbnail`) and formats Rupees (`en-IN`, `INR`).
7. **Centralized CSS Variables + Tailwind CSS v4 (`@theme inline`)**
   - [`src/index.css`](src/index.css) defines `:root` and `.dark` CSS custom properties (`--color-primary`, `--color-secondary`, `--color-offer`, `--color-amazon-yellow`, `--color-amazon-orange`, `--color-page`, `--color-surface`, `--font-sans`, `--font-display`) and exposes them to Tailwind utility classes plus `.btn-primary`, `.btn-secondary`, and `.btn-offer`.
   - **Why:** The entire website's color theme, buttons, and typography can be switched from one CSS file.
8. **Client-Side Persistence & Graceful Offline Fallback**
   - Cart, wishlist, and active user session persist in `localStorage`.
   - Services (`AuthContext`, `orderApi`, `adminApi`) catch `TypeError` network failures when the Express/MySQL backend is unreachable (`500+` proxy errors or server stopped) and fall back to `localStorage` so demo functionality never breaks.

### B. Backend, Security & MySQL Concepts
1. **RESTful API Design (`Express 5`)**
   - Clean HTTP verbs and resource routes:
     - `GET /api/health` — verifies MySQL connectivity (`SELECT 1`)
     - `POST /api/auth/register`, `POST /api/auth/login`, `PUT /api/auth/profile/:id`
     - `GET /api/products`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`
     - `GET /api/orders` (with optional `?userId=`), `POST /api/orders`, `PUT /api/orders/:id/status`
2. **MySQL Connection Pooling (`mysql2/promise`)**
   - [`server/db.js`](server/db.js) configures `mysql.createPool({ connectionLimit: 10, waitForConnections: true })` instead of opening/closing a single connection per request.
3. **Normalized Relational Database Schema (4 Tables)**
   - `users` → `orders` (`FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL`)
   - `orders` → `order_items` (`FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE`)
   - `products` (standalone admin CRUD catalog)
   - `ENUM` columns enforce valid user roles (`'customer' | 'admin'`) and valid order statuses (`'Processing' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled'`).
4. **Database Transactions on Order Creation**
   - `POST /api/orders` grabs a connection (`db.getConnection()`), calls `conn.beginTransaction()`, inserts into `orders` and loops to insert all `order_items`, then calls `conn.commit()`. On any error, `conn.rollback()` runs inside `catch` and `conn.release()` runs inside `finally`.
   - **Why:** Prevents half-saved orders (e.g., an order header without its line items).
5. **SQL Injection Prevention**
   - Every MySQL query uses parameterized placeholders (`?`), e.g., `db.query('SELECT * FROM users WHERE email = ?', [email])`.
6. **Password Hashing with Salt + Timing-Safe Verification**
   - Uses Node.js built-in `crypto.scryptSync(password, salt, 64)` with a random 16-byte hex salt per user, and verifies login using `crypto.timingSafeEqual` to prevent timing attacks—without external auth dependencies.
7. **Vite Development Proxy (`vite.config.js`)**
   - Forwards `/api/*` requests from `localhost:5173` (or your Wi-Fi IP for mobile testing) directly to `http://localhost:5000`.
   - **Why:** Avoids hardcoding `http://localhost:5000` in frontend service files (which would fail when testing on a mobile phone over Wi-Fi!).

---

## 5. End-to-End Flow Examples (Great for System Design Questions)

### Flow 1: How Products Load on the Storefront
1. `Home.jsx` or `Shop.jsx` calls `useProducts()`.
2. `productApi.fetchProducts()` runs `fetchDummyJsonGadgets()` (`smartphones`, `tablets`, `mobile-accessories` from DummyJSON) and `getAdminProducts()` (from MySQL `/api/products`) in parallel via `Promise.all`.
3. It prefixes Admin product IDs with `adm-` and merges them with local `LATEST_PRODUCTS` (`latest-` IDs), passing everything through `normalizeProduct()` so all items share consistent INR pricing and 7 gadget categories.

### Flow 2: Checkout to Admin Order Tracking
1. Checkout validates customer & address fields on the frontend.
2. `orderApi.createOrder()` sends `POST /api/orders` with `subtotal`, `shippingCost` (free when subtotal >= ₹999, else ₹99), `total`, and `items`.
3. Express runs a MySQL transaction inserting 1 row in `orders` and `N` rows in `order_items`, returning `ORD-XXXXX` with status `Processing`.
4. `CartContext.clearCart()` clears both React state and `localStorage`, and navigates to `/order-success` with `order` in router state.
5. Admin logs in (`admin@buybazaar.com` / `Admin123!`), opens `/admin`, views all orders, and calls `PUT /api/orders/:id/status` to move the order through `Packed` → `Shipped` → `Delivered`, immediately reflected on the user's `/orders` page.

---

## 6. Common Interview Questions & Answers

### Q1. Tell me about your BuyBazaar project and what problem it solves.
> "BuyBazaar is a responsive full-stack tech-gadgets e-commerce app built with React, Tailwind CSS, Node.js/Express, and MySQL. It demonstrates a complete shopping workflow: browsing categorized gadgets, searching with debounce, managing cart and wishlist state, registering/logging in, placing orders saved relationally in MySQL, and giving admins a dashboard for product CRUD and order status management."

### Q2. Why did you choose React Context API instead of Redux?
> "The app has straightforward shared UI state—cart, wishlist, auth user, theme, and toast notifications—without complex middleware or dozens of normalized reducers. Splitting state into focused contexts (`CartContext`, `WishlistContext`, `AuthContext`, etc.) kept the codebase modular, beginner-friendly, and zero-dependency while still preventing prop drilling."

### Q3. How does your Cart calculate totals and persist across page refreshes?
> "In `CartContext.jsx`, `useState` uses a lazy initializer to read `buybazaar_cart` from `localStorage` on first render, and a `useEffect` syncs updates back whenever `items` changes. Derived values—`itemCount`, `subtotal`, `shippingCost` (₹0 above ₹999, else ₹99), and `total`—are computed directly from `items` so they can never drift out of sync."

### Q4. Why did you use a MySQL transaction when creating an order?
> "An order spans two tables: `orders` (customer, address, totals) and `order_items` (each purchased product). Using `conn.beginTransaction()`, `conn.commit()`, and `conn.rollback()` ensures atomicity—either the entire order and all its items are saved together, or nothing is written if one insert fails."

### Q5. How did you handle security in authentication and database queries?
> "First, every SQL query uses `?` parameterized placeholders via `mysql2`, preventing SQL injection. Second, passwords are never stored in plain text—`server.js` hashes them with a unique 16-byte random salt using `crypto.scryptSync` and checks them with `crypto.timingSafeEqual`."

### Q6. What happens if the backend server or MySQL goes offline during a demo?
> "The frontend catches `TypeError` network failures or `5xx` proxy responses in `AuthContext`, `orderApi`, and `adminApi`, and smoothly falls back to seeded demo data and `localStorage` (`buybazaar_local_users`, `buybazaar_orders_db`, `buybazaar_admin_products_db`), while still throwing real HTTP validation errors like `401 Invalid email or password` or `409 Email already registered`."

### Q7. How did you make the project testable on your mobile phone over Wi-Fi?
> "I configured Vite with `server: { host: true, port: 5173 }` and added a `/api` proxy pointing to `http://localhost:5000`. Because the frontend calls relative `/api/...` paths instead of `http://localhost:5000`, a phone on the same Wi-Fi hits the laptop's Vite server, which proxies API requests seamlessly to Express."

### Q8. How did you organize theming so colors/fonts are easy to change?
> "I centralized all fonts, brand colors, surface tokens, and button classes (`.btn-primary`, `.btn-secondary`, `.btn-offer`) inside `src/index.css` using CSS variables (`:root` and `.dark`) mapped via Tailwind v4's `@theme inline`. Switching the site to a new theme—like our Amazon-style palette—only requires updating variables in one stylesheet."

### Q9. Why do you have ID prefixes like `latest-` and `adm-` in `productApi.js`?
> "Because `fetchProducts()` merges three sources: MySQL Admin products, local `LATEST_PRODUCTS`, and DummyJSON API items. Prefixing Admin IDs with `adm-` and curated 2026 IDs with `latest-` avoids ID collisions and lets `fetchProductById(id)` route directly to the correct data source."

### Q10. What limitations exist in the current version, and what would you improve for production?
> *(Interviewers love honest engineering reflection!)*
> 1. **Session Tokens & Route Protection:** Currently login returns the user profile JSON stored in `localStorage`, and `/api/products` or `/api/orders/:id/status` don't verify a signed JWT or HTTP-only cookie on the server yet. In production, I would issue `HttpOnly` JWT cookies and add Express auth/admin middleware.
> 2. **Inventory Decrement & Price Validation:** Checkout trusts totals sent by the client. In production, the backend should recalculate product prices from the database inside the order transaction and decrement `products.stock` atomically.
> 3. **Server-Side Pagination & Search:** Filtering/sorting currently happens in React after fetching all items; for thousands of products, I would move search, filter, sort, and pagination into SQL `WHERE` / `LIMIT` / `OFFSET` queries.
