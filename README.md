# ShopNest — E-Commerce Storefront & Admin Dashboard

Full-stack e-commerce product catalogue, shopping cart, order management, and role-based admin dashboard.

**Tech Stack:** React + TypeScript + Material UI (Frontend) · Node.js + Express + TypeScript (Backend) · PostgreSQL (plain SQL via `pg`, no ORM)

---

## Login Credentials

> **Admin Login URL:** `http://localhost:5174/admin/login`  
> **Customer Login / Register URL:** `http://localhost:5174/login` · `http://localhost:5174/register`

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Super Admin** | `admin@shopnest.in` | `Admin@123` | Full access (Products, Brands, Categories, Orders, Masterdata, Users, Roles) |
| **Store Manager** | `manager@shopnest.in` | `Admin@123` | Products, Brands, Categories, Orders |
| **Customer** | *(Register on `/register`)* | *(User chosen)* | Browse store, Cart, Checkout, My Orders, Profile, Product Reviews |

---

## Setup & Run Locally

### 1. Database Setup (PostgreSQL)

1. Create a database named `shopnest`:
   ```sql
   CREATE DATABASE shopnest;
   ```
2. Run the SQL scripts in order against the `shopnest` database:
   ```powershell
   $env:PGPASSWORD="changeme"
   psql -h localhost -p 5432 -U postgres -d shopnest -f database/01_tables.sql
   psql -h localhost -p 5432 -U postgres -d shopnest -f database/02_seed.sql
   psql -h localhost -p 5432 -U postgres -d shopnest -f database/03_electronics_data.sql
   psql -h localhost -p 5432 -U postgres -d shopnest -f database/06_orders.sql
   psql -h localhost -p 5432 -U postgres -d shopnest -f database/07_order_history.sql
   psql -h localhost -p 5432 -U postgres -d shopnest -f database/08_product_tabs.sql
   psql -h localhost -p 5432 -U postgres -d shopnest -f database/10_order_address_from_users.sql
   ```
   *(Note: `04_alter_role_permissions_json.sql` and `05_add_product_images_json.sql` are migration scripts only for older database schemas; fresh databases already have them via `01_tables.sql`.)*

### 2. Backend Setup

1. Create `backend/.env` from `backend/.env.example`:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
2. Update `backend/.env` with your PostgreSQL credentials (`DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_PASSWORD`) and strong `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` values.
3. Install dependencies and start the API server:
   ```powershell
   cd backend
   npm install
   npm run dev
   ```
   Backend runs at `http://localhost:5001` (`GET /api/health`).

### 3. Frontend Setup

1. `frontend/.env.local` is already included with the default local API & upload URLs:
   ```env
   VITE_API_BASE_URL=http://localhost:5001/api
   VITE_IMAGE_BASE_URL=http://localhost:5001/uploads
   ```
2. Install dependencies and start the dev server:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Frontend runs at `http://localhost:5174`.

---

## Core Features

### Admin Dashboard (`/admin`)
- **Product Management:** Create, edit, and delete products (updates UI instantly without page reload), multi-image upload (up to 10 images with live preview), quick-view product modal, and optimistic `version` edit lock.
- **Unique Random SKU Generator:** Generates unique `CAT-BRD-NAM-12345` SKUs from category, brand, and product name.
- **Brands & Categories CRUD:** Dynamic lookup dropdowns and full CRUD management (including parent → sub-category hierarchy).
- **Orders & Notifications:** Live admin alerts for new products, new orders, and out-of-stock items; order status workflow (`Placed` → `Packed` → `Shipped` → `Delivered` / `Cancelled`).
- **RBAC & Masterdata:** Role permissions stored in JSONB (`shopnest.role_permissions`), user management, and configurable masterdata labels.

### Public Storefront (`/`)
- **Store Grid:** Displays active products in a responsive grid with search, category/sub-category filtering, brand filtering, and price sorting.
- **Product Detail Page (`/product/:id`):** Full-size image gallery with clickable thumbnails, stock status chip, category breadcrumb, and tabbed details (**Description**, **Specifications**, **Delivery**, **Returns**, **Reviews**).
- **Customer Flow:** Persistent cart (`localStorage`), checkout with demo payment (`UPI: fail@upi` or `Card: 4000000000000002` to test payment failure), profile address auto-fill (`/profile`), and order timeline (`/orders`).

---

## Frontend Routes

| URL | Page | File |
|-----|------|------|
| `/` | Store grid | `frontend/src/pages/store/Shop.tsx` |
| `/product/:id` | Product detail & gallery | `frontend/src/pages/store/ProductDetail.tsx` |
| `/cart` | Shopping cart | `frontend/src/pages/store/Cart.tsx` |
| `/checkout` | Checkout & demo payment | `frontend/src/pages/store/Checkout.tsx` |
| `/orders` | Customer orders | `frontend/src/pages/store/MyOrders.tsx` |
| `/profile` | Customer profile | `frontend/src/pages/store/Profile.tsx` |
| `/login`, `/register` | Customer login / register | `frontend/src/pages/auth/Login.tsx` |
| `/admin/login` | Admin login | `frontend/src/pages/auth/Login.tsx` |
| `/admin/products` | Product table | `frontend/src/pages/admin/Products.tsx` |
| `/admin/products/new` | Add product | `frontend/src/pages/admin/ProductForm.tsx` |
| `/admin/products/:id/edit` | Edit product | `frontend/src/pages/admin/ProductForm.tsx` |
| `/admin/brands` | Brand CRUD | `frontend/src/components/LookupManager.tsx` |
| `/admin/categories` | Category CRUD | `frontend/src/components/LookupManager.tsx` |
| `/admin/orders` | Orders management | `frontend/src/pages/admin/Orders.tsx` |
| `/admin/masterdata` | Master data | `frontend/src/pages/admin/Masterdata.tsx` |
| `/admin/users` | Users | `frontend/src/pages/admin/Users.tsx` |
| `/admin/roles` | Role permissions | `frontend/src/pages/admin/Roles.tsx` |

---

## Folder Structure

```text
backend/src/
  main.ts              Express app entry point
  config/              Environment config, PostgreSQL pool, table names
  middleware/          JWT auth + permission checks, Multer upload, Zod validation
  helpers/             SKU generator, ID parser
  api/<module>/        routes.ts → handlers/ → services/ (SQL) → types/

frontend/src/
  api/                 Axios client with JWT auto-refresh & endpoint wrappers
  pages/               Storefront, Admin, and Auth pages
  components/          Reusable UI components (ProductCard, ImageUploader, etc.)
  layouts/ routes/     Navigation bars, route guards, role menu
```

For database schema details and API reference, see [DATABASE_TABLES.md](DATABASE_TABLES.md) and [API_AND_QUERIES.md](API_AND_QUERIES.md).
