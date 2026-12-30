# ShopNest — Database Tables

Database: `shopnest` · Schema: `shopnest` · **Total: 10 tables**

| # | Table | What it stores | Columns |
|---|-------|----------------|---------|
| 1 | `masterdata` | Dropdown options and labels (status, stock label, user type, payment method, order status) | id, domain, key, display_text, value, color, display_order, is_active, is_system |
| 2 | `roles` | User roles (Super Admin, Store Manager, Customer) | id, code, name |
| 3 | `permissions` | Each action a user can do (`products:create`) | id, code, module, action |
| 4 | `role_permissions` | List of permission codes for each role in JSON | role_id, role_name, permissions |
| 5 | `users` | Admin and customer accounts + saved address | id, name, email, password_hash, user_type, role_id, is_active, mobile, address, pincode, created_at |
| 6 | `brands` | Brand names for the dropdown | id, name, created_at |
| 7 | `categories` | Main categories and sub-categories | id, name, parent_id, created_at |
| 8 | `products` | All product details, images, tabs, reviews, and edit lock | id, name, sku, brand_id, category_id, price, stock, description, image_path, images, status, version, specifications, delivery_info, return_policy, reviews, created_at, updated_at |
| 9 | `orders` | Customer orders, items, and status timeline | id, user_id, full_name, items, total, payment_method, payment_status, status, history, created_at |
| 10 | `notifications` | Alerts shown to admin users | id, message, link, permission, is_read, created_at |

*Note: Shopping cart items are saved in the browser (`localStorage`), so there is no cart table.*

---

## How the Tables Connect

```text
roles ──< role_permissions
roles ──< users ──< orders
brands ──< products >── categories
categories ──< categories (parent_id: Electronics → Mobiles)
```

- `users.user_type`, `products.status`, `orders.payment_method`, and `orders.status` use `key` values from the `masterdata` table.

---

## How to Create the Database (pgAdmin / DBeaver / psql)

1. Connect to the `postgres` database and run:
   ```sql
   CREATE DATABASE shopnest;
   ```
2. Open the `shopnest` database and run these 2 SQL files in order:
   1. [database/01_tables.sql](database/01_tables.sql) — creates the `shopnest` schema and all 10 tables
   2. [database/02_seed.sql](database/02_seed.sql) — adds required `masterdata`, `roles`, `permissions`, `role_permissions`, and 2 admin logins

*(Brands, categories, and products start empty so you can add them directly from the Admin UI.)*

---

## Sample Logins (Password: `Admin@123`)

| Email | Role | What they can see |
|-------|------|-------------------|
| `admin@shopnest.in` | Super Admin | Everything |
| `manager@shopnest.in` | Store Manager | Products, Brands, Categories, Orders only |

For a customer account, click **Register** on the store page (`/register`).
