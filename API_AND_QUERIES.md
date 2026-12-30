# ShopNest — All APIs and SQL Queries

Base URL: `http://localhost:5001/api`.  
Every API gives back `{ status, message, data }` (and `fields` if something in the form is wrong).  
`$1, $2` are safe spots for values so nobody can break the SQL query. Every table name starts with `shopnest.`.

---

## 1. Login & Profile — `api/auth`

| API | What it does | SQL Query / Steps |
|-----|--------------|-------------------|
| POST `/auth/login` `{email, password, user_type}` | Sign in | `SELECT id, password_hash, user_type, is_active FROM users WHERE email = $1` + check password |
| POST `/auth/register` `{name, email, password}` | Make a new customer account | `INSERT INTO users (...) VALUES (..., 'CUSTOMER', (SELECT id FROM roles WHERE code = 'CUSTOMER'))` |
| GET `/auth/me` | Get my info and permissions | Join `users` and `roles`, then run the permission query below |
| PUT `/auth/profile` `{mobile, address, pincode}` | Save my phone and address | `UPDATE users SET mobile = $1, address = $2, pincode = $3 WHERE id = $4` |
| POST `/auth/refresh` `{refresh_token}` | Get fresh login tokens | `SELECT 1 FROM users WHERE id = $1 AND is_active = TRUE`, then make new access + refresh tokens |

**How login tokens work:**
- Login and Register give two tokens: `token` (access token) and `refresh_token`.
- Logout just removes those tokens from the browser.

**How permission check works (`middleware/auth.ts`):**

```sql
SELECT rp.permissions
FROM users u
JOIN role_permissions rp ON rp.role_id = u.role_id
WHERE u.id = $1 AND u.is_active = TRUE;
```

All APIs need a login token and permission, except `/public/*`, `GET /masterdata`, login, register, and refresh.

---

## 2. Master Data — `api/masterdata`

| API | What it does | SQL Query / Steps |
|-----|--------------|-------------------|
| GET `/masterdata` | List all labels | `SELECT * FROM masterdata ORDER BY domain, display_order, id` |
| POST `/masterdata` | Add a new label | Check if same key exists, then `INSERT INTO masterdata (...)` |
| PUT `/masterdata/:id` | Edit a label | `UPDATE masterdata SET display_text, value, color, display_order, is_active WHERE id = $6` |
| DELETE `/masterdata/:id` | Delete a label | Check it is not a system item or in use, then `DELETE FROM masterdata WHERE id = $1` |

---

## 3. Roles & Users — `api/roles`, `api/users`

| API | What it does | SQL Query / Steps |
|-----|--------------|-------------------|
| GET `/roles` | List roles with their permission list | `roles LEFT JOIN role_permissions` (`rp.permissions` JSON array) |
| GET `/roles/permissions` | List all available permissions | `SELECT id, code, module, action FROM permissions ORDER BY id` |
| PUT `/roles/:id/permissions` `{permissions}` | Save permissions for a role | `INSERT INTO role_permissions (role_id, role_name, permissions) ... ON CONFLICT (role_id) DO UPDATE` |
| GET `/users` | List staff and users | `users JOIN roles` |
| POST `/users` | Add a new admin user | `INSERT INTO users (...) VALUES (..., 'ADMIN', $4)` |
| PUT `/users/:id/active` | Turn user on or off | `UPDATE users SET is_active = $1 WHERE id = $2` |

---

## 4. Brands & Categories — `api/brands`, `api/categories`

*(Categories work the same way using `/categories`, the `categories` table, and `category_id`.)*

| API | What it does | SQL Query |
|-----|--------------|-----------|
| GET `/brands` | List all brands | `SELECT id, name FROM brands ORDER BY name` |
| POST `/brands` `{name}` | Add a brand | Check duplicate name, then `INSERT INTO brands (name) VALUES ($1) RETURNING id, name` |
| PUT `/brands/:id` `{name}` | Edit a brand | Check duplicate name, then `UPDATE brands SET name = $1 WHERE id = $2 RETURNING id, name` |
| DELETE `/brands/:id` | Delete a brand | Check if products use it, then `DELETE FROM brands WHERE id = $1 RETURNING id` |

- Check duplicate name: `SELECT 1 FROM brands WHERE LOWER(name) = LOWER($1) AND id <> $2`
- Check if used by a product: `SELECT 1 FROM products WHERE brand_id = $1 LIMIT 1`

**Categories with sub-categories:**
`POST/PUT /categories` takes `{name, parent_id}` (`parent_id` is empty for a main category). Only 2 levels are allowed (Main Category → Sub-Category).

```sql
SELECT c.id, c.name, c.parent_id, p.name AS parent_name
FROM categories c
LEFT JOIN categories p ON p.id = c.parent_id;
```

You cannot delete a category if it has sub-categories or products inside it.

---

## 5. Products (Admin) — `api/products`

**Product query with brand and category names:**

```sql
SELECT p.*,
       CASE
         WHEN jsonb_array_length(p.images) > 0 THEN p.images
         ELSE jsonb_build_array(p.image_path)
       END AS images,
       b.name AS brand_name, c.name AS category_name
FROM products p
JOIN brands b ON b.id = p.brand_id
JOIN categories c ON c.id = p.category_id;
```

| API | What it does | SQL Query / Steps |
|-----|--------------|-------------------|
| GET `/products` | Show products table | Product query above + `ORDER BY p.id DESC` |
| GET `/products/:id` | Load one product to edit | Product query above + `WHERE p.id = $1` |
| POST `/products` (form-data) | Add a product | Save up to 10 images, then `INSERT INTO products (..., image_path, images, ...) RETURNING id` |
| PUT `/products/:id` (form-data) | Edit a product | Keep chosen old images + save new ones, `UPDATE products SET ..., version = version + 1 WHERE id = $11 AND version = $12` |
| DELETE `/products/:id` | Delete a product | `DELETE FROM products WHERE id = $1 RETURNING image_path, images` (then delete image files from disk) |
| POST `/products/generate-sku` `{name, brand_id, category_id}` | Make a new SKU | See SKU steps below |

**Form fields:** `name`, `brand_id`, `category_id`, `price`, `stock`, `description`, `specifications`, `delivery_info`, `return_policy`, `sku`, `status`, `images` (files), `existing_images` (on edit), `version` (on edit).

**Edit lock check:**

```sql
UPDATE products SET ..., version = version + 1
WHERE id = $11 AND version = $12
RETURNING id;
-- If no row comes back, another person already changed this product (returns 409 error).
```

---

## 6. Random SKU Generator — `helpers/skuHelper.ts`

Format: `CATEGORY(3)-BRAND(3)-NAME(3)-5 random numbers` → Example: `MOB-SAM-GAL-48213`

1. Get names: `SELECT b.name AS brand, c.name AS category FROM brands b, categories c WHERE b.id = $1 AND c.id = $2`
2. Join first 3 letters of category, brand, and product name + 5 random digits.
3. Check if already used: `SELECT 1 FROM products WHERE sku = $1`. If used, pick a new random number and check again.

---

## 7. Public Store — `api/public`

| API | What it does | SQL Query |
|-----|--------------|-----------|
| GET `/public/products` | Storefront grid | Active products JOIN query + `WHERE p.status = 'ACTIVE' ORDER BY p.id DESC` |
| GET `/public/products/:id` | Product detail page | Active products JOIN query + `WHERE p.status = 'ACTIVE' AND p.id = $1` |

---

## 8. Orders & Timeline — `api/orders`

| API | Who can use | SQL Query / Steps |
|-----|-------------|-------------------|
| POST `/orders/checkout` `{full_name, mobile, address, pincode, payment_method, upi_id, card_number, items:[{product_id, qty}]}` | Customer | Runs inside a safe transaction (see below) and saves address to `users` |
| GET `/orders/mine` | Customer | Get my orders with `mobile, address, pincode` from `users` |
| GET `/orders` | Staff (`orders:view`) | `SELECT o.*, u.mobile, u.address, u.pincode FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC` |
| PUT `/orders/:id/status` `{status}` | Staff (`orders:edit`) | Lock order row, update `status`, `payment_status`, and `history`; if cancelled, add stock back |

**Checkout transaction steps:**

```sql
BEGIN;
SELECT id, name, price, stock FROM products WHERE id = ANY($1) AND status = 'ACTIVE' ORDER BY id FOR UPDATE; -- lock rows
UPDATE users SET mobile = $1, address = $2, pincode = $3 WHERE id = $4; -- save address to profile
INSERT INTO orders (...) VALUES (...) RETURNING id;
UPDATE products SET stock = stock - $1, version = version + 1 WHERE id = $2 RETURNING stock;
INSERT INTO notifications (message, link, permission) VALUES ($1, $2, $3);
COMMIT; -- If anything goes wrong, ROLLBACK undoes everything
```

**Order timeline update (when status changes):**

```sql
UPDATE orders
SET status = $1, payment_status = $2,
    history = history || jsonb_build_array(jsonb_build_object('status', $1::text, 'at', NOW()))
WHERE id = $3;
```

---

## 9. Notifications — `api/notifications`

| API | What it does | SQL Query |
|-----|--------------|-----------|
| GET `/notifications` | Get latest 20 alerts for my role | `SELECT ... FROM notifications WHERE permission = ANY($1) ORDER BY id DESC LIMIT 20` |
| PUT `/notifications/read-all` | Mark alerts as read | `UPDATE notifications SET is_read = TRUE WHERE permission = ANY($1)` (or filter by `link` too) |

The admin header checks for new alerts every 10 seconds. When you open a page like `/admin/orders`, it marks alerts for that page as read.

---

## 10. Reviews — `api/reviews` (`products.reviews` JSON column)

| API | Who can use | SQL Query |
|-----|-------------|-----------|
| GET `/public/products/:id/reviews` | Everyone | `SELECT reviews FROM products WHERE id = $1` |
| POST `/reviews` `{product_id, rating, comment}` | Customer | `UPDATE products SET reviews = new_review || old_reviews (without old review from same user) WHERE id = $1` |
