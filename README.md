# BuyBazaar — React + Express + MySQL Gadgets E-Commerce App

A beginner-friendly, full-stack gadgets e-commerce application built with **React (Vite + Tailwind CSS)** on the frontend and **Node.js + Express + MySQL** on the backend.

---

## Tech Stack (Simple & Fresher-Friendly)

- **Frontend:** React (`useState`, `useEffect`, `useContext`), React Router DOM, Tailwind CSS, Fetch API (`async/await`, `try/catch`)
- **Backend:** Node.js, Express, `mysql2`
- **Database:** MySQL 8.0 (`users`, `products`, `orders`, `order_items`)
- **Catalog Data:** DummyJSON + `public/latest-gadgets.json` + MySQL Admin Products

---

## Features Implemented

1. **Gadget Storefront:** Mobiles, TWS Earbuds, Tablets, Wired Headphones, Power Banks, Power Cables, and Adapters.
2. **Add to Cart & Wishlist:** Managed with React Context API + `localStorage`.
3. **User Authentication (MySQL):** Register, Login, and Profile update stored in MySQL `users` table with client-side & server-side form validation.
4. **Checkout & Order History (MySQL):** Orders save to MySQL `orders` and `order_items` tables and appear in **My Orders** and **Admin Dashboard**.
5. **Admin Order Management:** Admin login (`admin@buybazaar.com` / `Admin123!`) can inspect all customer orders and update status (`Processing`, `Packed`, `Shipped`, `Delivered`, `Cancelled`).
6. **Admin Product CRUD (MySQL):** `GET`, `POST`, `PUT`, and `DELETE` products directly in MySQL `products` table.

---

## Step-by-Step Setup (MySQL + Backend + Frontend)

### 1. Setup MySQL Database
1. Start your **MySQL 8.0** service.
2. Open MySQL Workbench or MySQL CLI and run [`server/schema.sql`](server/schema.sql):
   ```sql
   SOURCE server/schema.sql;
   ```
   This creates `buybazaar_db`, the 4 tables (`users`, `products`, `orders`, `order_items`), and seeds:
   - **Admin:** `admin@buybazaar.com` / `Admin123!`
   - **Customer:** `demo@buybazaar.com` / `BuyBazaar123!`

### 2. Configure & Start the Backend (`server/`)
1. Edit [`server/.env`](server/.env) and set your MySQL `DB_USER` and `DB_PASSWORD`:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=buybazaar_db
   ```
2. Install server packages and start the API:
   ```bash
   cd server
   npm install
   npm start
   ```
   Server runs at `http://localhost:5000`.

### 3. Start the React Frontend
In the project root (`buybazaar/`):
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
