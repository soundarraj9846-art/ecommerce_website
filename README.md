# ShopEase — Full-Stack E-Commerce Web Application

A clean, beginner-friendly online shopping platform built for a **B.Tech college project demonstration**. Customers can browse products, search and filter by category, manage a MySQL-backed shopping cart, place **Cash on Delivery** orders, and track order progress. Administrators can manage products, inventory stock, and customer orders from a dedicated dashboard.

---

## Screenshots

### Home Page
![ShopEase Home Page](screenshots/home-page.jpg)

### All Products Page
![ShopEase Products Page](screenshots/products-page.jpg)

---

## Technology Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios, Lucide Icons
- **Backend:** Node.js, Express.js
- **Database:** MySQL (compatible with MySQL 8.0+ and MariaDB 10.6+/11.x)
- **Authentication:** JSON Web Tokens (JWT)
- **Password Security:** `bcrypt` (salt rounds = 10)

---

## Features

### Customer Features
- **Register / Login / Logout** with hashed passwords and JWT authentication
- **Browse Products** with images, descriptions, prices, and live stock status
- **Search & Filter** products by name, category, and sort order
- **Product Details Page** with quantity selector bounded by available stock
- **Persistent Shopping Cart** stored in MySQL (add, remove, update quantity, live subtotal/total, prevents ordering above stock)
- **Checkout (Cash on Delivery)** with form validation, unique order ID generation (`SE-YYYYMMDD-XXXXXX`), and server-verified totals inside a MySQL transaction
- **My Orders & Order Tracking** with visual progress timeline (`Pending` → `Processing` → `Shipped` → `Delivered`, or `Cancelled`)
- **Strict Ownership Security:** users can only access their own orders

### Admin Features
- **Admin Dashboard** showing total products, total orders, registered customers, completed sales (from `Delivered` orders), recent orders, and low-stock alerts
- **Product Management:** add, edit, delete products, and update stock levels
- **Order Management:** view all customer orders, filter by status, and update order status (cancelling automatically restores stock in a transaction)

---

## Project Structure

```text
ecom/
├── database/
│   ├── schema.sql          # Creates `shopease` database and all tables with foreign keys
│   └── seed.sql            # Inserts 12 sample products (safe to run multiple times)
├── backend/
│   ├── src/
│   │   ├── config/db.js            # MySQL connection pool (mysql2/promise)
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js   # Verifies Bearer JWT token
│   │   │   ├── roleMiddleware.js   # Enforces Admin role access
│   │   │   └── errorHandler.js     # Clean 404 & global error handling
│   │   ├── controllers/            # Business logic (auth, products, cart, orders, admin)
│   │   ├── routes/                 # Express RESTful route definitions
│   │   ├── utils/validators.js     # Input validation helpers
│   │   ├── scripts/
│   │   │   ├── initDb.js           # Runs schema.sql + seed.sql via `npm run db:init`
│   │   │   └── createAdmin.js      # Secure CLI script to create the first admin account
│   │   ├── app.js                  # Express app configuration
│   │   └── server.js               # Server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/images/      # Offline-ready SVG product illustrations + placeholder
│   ├── src/
│   │   ├── api/axios.js            # Axios client with automatic JWT header & 401 handler
│   │   ├── context/
│   │   │   ├── AuthContext.jsx     # Manages user login state & role
│   │   │   └── CartContext.jsx     # Syncs cart state with the backend API
│   │   ├── components/             # Reusable UI (Navbar, Footer, ProductCard, ProtectedRoute, etc.)
│   │   ├── pages/                  # All 12 application pages
│   │   ├── utils/formatters.js     # INR currency, date formatting, status styles
│   │   ├── App.jsx                 # Client-side routes
│   │   └── main.jsx                # React root entry point
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## Database Design (`shopease`)

1. **`users`** — `id`, `name`, `email` (UNIQUE), `password` (bcrypt hash), `role` (`user` / `admin`), `created_at`
2. **`products`** — `id`, `name`, `description`, `price`, `image`, `category`, `stock`, `created_at`
3. **`cart_items`** — `id`, `user_id` (FK → `users.id`), `product_id` (FK → `products.id`), `quantity`, `created_at`
4. **`orders`** — `id`, `order_code` (UNIQUE), `user_id` (FK → `users.id`), `customer_name`, `total_amount`, `delivery_address`, `phone`, `payment_method`, `status`, `created_at`
5. **`order_items`** — `id`, `order_id` (FK → `orders.id`), `product_id` (FK → `products.id`), `quantity`, `price` (price snapshot at checkout)

---

## Installation & Setup Guide

### Prerequisites
- **Node.js** v18 or higher (with npm)
- **MySQL 8.0+** or **MariaDB 10.6+/11.x** (XAMPP, MySQL Server, or portable MariaDB)

### Step 1: Start MySQL / MariaDB
Make sure your MySQL or MariaDB server is running on `127.0.0.1:3306`.

> If you are using the portable MariaDB installed during setup on this machine, start it by running:
> ```powershell
> & "C:\Users\Shanker\AppData\Local\ShopEase\start-db.ps1"
> ```
> (Keep that terminal open while using ShopEase, or close it when done.)

### Step 2: Configure Environment Variables
1. Copy `backend/.env.example` to `backend/.env` and update:
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=shopease`
   - `JWT_SECRET` (set a long random string)
2. Copy `frontend/.env.example` to `frontend/.env` (default `VITE_API_URL=http://localhost:5000/api` works out of the box).

### Step 3: Install Dependencies
```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### Step 4: Create Database & Load Sample Products
Option A — **Using the built-in Node script (easiest):**
```bash
cd backend
npm run db:init
```

Option B — **Manually via MySQL CLI or Workbench:**
Run `database/schema.sql` first, then run `database/seed.sql`.

### Step 5: Create the First Admin Account Securely
Public registration (`POST /api/auth/register`) **always** assigns the `user` role so nobody can register themselves as an admin.

Create your first admin account with the CLI script (choose your own strong password):

```bash
cd backend
node src/scripts/createAdmin.js "Admin Name" "admin@shopease.local" "YourStrongPassword123"
```

Or configure `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env` and run:
```bash
npm run seed:admin
```

### Step 6: Run the Application
Open two terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend UI (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```

Visit **http://localhost:5173** in your browser!

---

## RESTful API Overview

| Group | Method | Endpoint | Access | Description |
| --- | --- | --- | --- | --- |
| Health | `GET` | `/api/health` | Public | API status check |
| Auth | `POST` | `/api/auth/register` | Public | Register a customer account |
| Auth | `POST` | `/api/auth/login` | Public | Authenticate & receive JWT |
| Auth | `GET` | `/api/auth/me` | Auth | Get current logged-in user |
| Products | `GET` | `/api/products?search=&category=&sort=` | Public | List, search, filter & sort products |
| Products | `GET` | `/api/products/categories` | Public | Get unique product categories |
| Products | `GET` | `/api/products/:id` | Public | Get single product details |
| Products | `POST` | `/api/products` | Admin | Create product |
| Products | `PUT` | `/api/products/:id` | Admin | Update product & stock |
| Products | `DELETE` | `/api/products/:id` | Admin | Delete product |
| Cart | `GET` | `/api/cart` | User | Get cart items, subtotal & total |
| Cart | `POST` | `/api/cart` | User | Add item (stock-validated) |
| Cart | `PUT` | `/api/cart/:productId` | User | Update item quantity |
| Cart | `DELETE` | `/api/cart/:productId` | User | Remove item from cart |
| Cart | `DELETE` | `/api/cart` | User | Clear cart |
| Orders | `POST` | `/api/orders` | User | Place COD order in a DB transaction |
| Orders | `GET` | `/api/orders/my` | User | List logged-in user's orders |
| Orders | `GET` | `/api/orders/:id` | Owner / Admin | Get order details & tracking items |
| Admin | `GET` | `/api/admin/stats` | Admin | Dashboard stats, recent orders & low stock |
| Admin | `GET` | `/api/admin/orders?status=` | Admin | View all customer orders |
| Admin | `PATCH` | `/api/admin/orders/:id/status` | Admin | Update order status |

---

## Security Highlights

- **No plain-text passwords:** Every password is hashed with `bcrypt` before saving to MySQL.
- **Environment secrets:** Database credentials and `JWT_SECRET` live in `.env` (gitignored).
- **Parameterized SQL queries:** All database queries use placeholders (`?`) to prevent SQL injection.
- **Role-based authorization:** Admin endpoints verify both a valid JWT and `req.user.role === 'admin'`.
- **Order ownership checks:** Regular users receive `403 Forbidden` if they request another user's order ID.
- **Server-side pricing & transactions:** Checkout never trusts frontend prices/totals. It locks stock rows (`SELECT ... FOR UPDATE`), verifies stock, calculates totals from database prices, creates the order + items, deducts stock, and clears the cart atomically inside a MySQL transaction.

---

## How Important Files Work (Beginner Guide)

- **`backend/src/config/db.js`:** Creates a MySQL *connection pool* so Express can run queries quickly and reuse connections instead of opening a new one per request.
- **`backend/src/middleware/authMiddleware.js`:** Runs before protected routes, checks the `Authorization: Bearer <token>` header, verifies the JWT signature, and puts the user info in `req.user`.
- **`backend/src/controllers/orderController.js`:** Contains the checkout *transaction*. If any step fails (for example, stock runs out for the second item), `connection.rollback()` undoes everything so the database never gets stuck in a half-finished state.
- **`frontend/src/api/axios.js`:** Creates a shared Axios instance that automatically attaches the JWT token to every API request and clears expired sessions on `401` errors.
- **`frontend/src/context/AuthContext.jsx` & `CartContext.jsx`:** Use React Context so the Navbar, ProductCards, Cart page, and Checkout page all share live login and cart data without passing props through every component.
- **`frontend/src/components/ProtectedRoute.jsx`:** Wraps private routes (`/cart`, `/checkout`, `/orders`) and admin routes (`/admin/*`) so unauthorized visitors are redirected automatically.

---

## Troubleshooting

- **`ECONNREFUSED 127.0.0.1:3306`:** MySQL/MariaDB is not running. Start your database service (or `start-db.ps1`) and try again.
- **`Access denied for user`:** Double-check `DB_USER` and `DB_PASSWORD` in `backend/.env`.
- **`CORS` error in browser:** Make sure `CLIENT_ORIGIN` in `backend/.env` matches your frontend URL (`http://localhost:5173`).
- **Cannot delete a product:** Products already referenced inside past customer orders cannot be deleted to preserve order history. Edit the product and set its stock to `0` instead.
