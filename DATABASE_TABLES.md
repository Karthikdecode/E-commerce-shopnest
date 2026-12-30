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
2. Open the `shopnest` database and run these SQL files in order:
   1. [database/01_tables.sql](database/01_tables.sql) — creates the `shopnest` schema and main tables
   2. [database/02_seed.sql](database/02_seed.sql) — adds default roles, permissions, masterdata, and 2 admin logins
   3. [database/03_electronics_data.sql](database/03_electronics_data.sql) — *(optional)* adds sample brands, categories, and 8 electronics products
   4. [database/06_orders.sql](database/06_orders.sql) — adds `orders`, `notifications`, product `version`, and user address columns
   5. [database/07_order_history.sql](database/07_order_history.sql) — adds `history` timeline column to `orders`
   6. [database/08_product_tabs.sql](database/08_product_tabs.sql) — adds `specifications`, `delivery_info`, `return_policy`, and `reviews` to `products`
   7. [database/10_order_address_from_users.sql](database/10_order_address_from_users.sql) — keeps customer `mobile`, `address`, `pincode` only in `users`

*(Files `04_alter_role_permissions_json.sql` and `05_add_product_images_json.sql` are only for upgrading old databases. For a brand new database, you can skip `04` and `05` because `01_tables.sql` already has those updates.)*

---

## Sample Logins (Password: `Admin@123`)

| Email | Role | What they can see |
|-------|------|-------------------|
| `admin@shopnest.in` | Super Admin | Everything |
| `manager@shopnest.in` | Store Manager | Products, Brands, Categories, Orders only |

For a customer account, click **Register** on the store page (`/register`).
