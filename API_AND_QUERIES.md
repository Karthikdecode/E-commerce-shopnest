# ShopNest — எல்லா APIs மற்றும் Queries

Base URL: `http://localhost:5001/api`. Response எப்போதும் `{ status, message, data }` (தவறு என்றால் `fields`-உம்).
`$1, $2` என்பது values-ஐ பாதுகாப்பாக அனுப்பும் இடம் (SQL injection தடுக்க). Table பெயர்கள் முன்னால் `shopnest.` வரும்.

## Login — `api/auth`

| API | வேலை | Query |
|-----|------|-------|
| POST `/auth/login` `{email, password, user_type}` | login | `SELECT id, password_hash, user_type, is_active FROM users WHERE email = $1` + bcrypt compare |
| POST `/auth/register` `{name, email, password}` | customer account | `INSERT INTO users (...) VALUES (..., 'CUSTOMER', (SELECT id FROM roles WHERE code = 'CUSTOMER'))` |
| GET `/auth/me` | user + permissions | users JOIN roles; permissions query கீழே |

Permission check (`middleware/auth.ts`):

```sql
SELECT p.code FROM users u
JOIN role_permissions rp ON rp.role_id = u.role_id
JOIN permissions p ON p.id = rp.permission_id
WHERE u.id = $1 AND u.is_active = TRUE
```

`/public/*`, `GET /masterdata`, login, register தவிர மற்ற எல்லா API-க்கும் token + permission தேவை.

## Master data — `api/masterdata`

| API | Query |
|-----|-------|
| GET `/masterdata` | `SELECT * FROM masterdata ORDER BY domain, display_order, id` |
| POST `/masterdata` | duplicate check, `INSERT INTO masterdata (...)` |
| PUT `/masterdata/:id` | `UPDATE masterdata SET display_text, value, color, display_order, is_active WHERE id = $6` |
| DELETE `/masterdata/:id` | system value / பயன்பாட்டில் உள்ளதா check, `DELETE FROM masterdata WHERE id = $1` |

## Roles, Users — `api/roles`, `api/users`

| API | Query |
|-----|-------|
| GET `/roles` | roles LEFT JOIN role_permissions, `array_agg(permission_id)` |
| GET `/roles/permissions` | `SELECT id, code, module, action FROM permissions` |
| PUT `/roles/:id/permissions` | transaction: `DELETE FROM role_permissions WHERE role_id = $1`, பிறகு `INSERT` |
| GET `/users` | users JOIN roles |
| POST `/users` | `INSERT INTO users (...) VALUES (..., 'ADMIN', $4)` |
| PUT `/users/:id/active` | `UPDATE users SET is_active = $1 WHERE id = $2` |

## Brands (categories-உம் இதே மாதிரி: `/categories`, `categories` table, `category_id`)

| API | வேலை | Query |
|-----|------|-------|
| GET `/brands` | list | `SELECT id, name FROM brands ORDER BY name` |
| POST `/brands` `{name}` | add | duplicate check, பிறகு `INSERT INTO brands (name) VALUES ($1) RETURNING id, name` |
| PUT `/brands/:id` `{name}` | edit | duplicate check, பிறகு `UPDATE brands SET name = $1 WHERE id = $2 RETURNING id, name` |
| DELETE `/brands/:id` | delete | products இருக்கா என்று check, பிறகு `DELETE FROM brands WHERE id = $1 RETURNING id` |

Duplicate check: `SELECT 1 FROM brands WHERE LOWER(name) = LOWER($1) AND id <> $2`
Used check: `SELECT 1 FROM products WHERE brand_id = $1 LIMIT 1`

## Categories — sub-category

`POST/PUT /categories` `{name, parent_id}` (`parent_id` இல்லை என்றால் main category). இரண்டு level மட்டும்.

```sql
SELECT c.id, c.name, c.parent_id, p.name AS parent_name
FROM categories c LEFT JOIN categories p ON p.id = c.parent_id
```

Delete: sub-category அல்லது product இருந்தால் தடுக்கும்.

## Products (Admin) — `backend/src/api/products`

`JOIN` query (brand, category பெயரோடு product):

```sql
SELECT p.*, b.name AS brand_name, c.name AS category_name
FROM products p
JOIN brands b ON b.id = p.brand_id
JOIN categories c ON c.id = p.category_id
```

| API | வேலை | Query |
|-----|------|-------|
| GET `/products` | table | JOIN query + `ORDER BY p.id DESC` |
| GET `/products/:id` | edit form | JOIN query + `WHERE p.id = $1` |
| POST `/products` (form-data) | add | `INSERT INTO products (name, sku, brand_id, category_id, price, stock, description, image_path, status) VALUES ($1..$9) RETURNING id` |
| PUT `/products/:id` (form-data) | edit | `UPDATE products SET name=$1, sku=$2, ..., updated_at=NOW() WHERE id=$10` |
| DELETE `/products/:id` | delete | `DELETE FROM products WHERE id = $1 RETURNING image_path` (பிறகு image file-உம் delete) |
| POST `/products/generate-sku` `{name, brand_id, category_id}` | SKU | கீழே |

Form fields: `name, brand_id, category_id, price, stock, description, sku, status, image`

## SKU generator — `helpers/skuHelper.ts`

Format: `CATEGORY(3)-BRAND(3)-NAME(3)-5 random digits` → `MOB-SAM-GAL-48213`

1. `SELECT b.name AS brand, c.name AS category FROM brands b, categories c WHERE b.id = $1 AND c.id = $2`
2. Random number சேர்த்து SKU உருவாக்கு
3. `SELECT 1 FROM products WHERE sku = $1` — ஏற்கனவே இருந்தால் மறுபடி உருவாக்கு

## Store (public) — `backend/src/api/public`

| API | வேலை | Query |
|-----|------|-------|
| GET `/public/products` | store grid | JOIN query + `WHERE p.status = 'ACTIVE' ORDER BY p.id DESC` |
| GET `/public/products/:id` | detail page | JOIN query + `WHERE p.status = 'ACTIVE' AND p.id = $1` |

## Orders — `api/orders`

| API | யார் | Query |
|-----|------|-------|
| POST `/orders/checkout` `{full_name, mobile, address, pincode, payment_method, upi_id, card_number, items:[{product_id, qty}]}` | customer | transaction (கீழே) |
| GET `/orders/mine` | customer | `SELECT * FROM orders WHERE user_id = $1 ORDER BY id DESC` |
| GET `/orders` | orders:view | `SELECT * FROM orders ORDER BY id DESC` |
| PUT `/orders/:id/status` `{status}` | orders:edit | `SELECT ... FOR UPDATE`, `UPDATE orders SET status, payment_status`; cancel என்றால் stock திரும்ப |

Checkout transaction:

```sql
BEGIN;
SELECT id, name, price, stock FROM products WHERE id = ANY($1) AND status = 'ACTIVE' ORDER BY id FOR UPDATE; -- lock
INSERT INTO orders (...) VALUES (...) RETURNING id;
UPDATE products SET stock = stock - $1, version = version + 1 WHERE id = $2 RETURNING stock;
INSERT INTO notifications (message, link, permission) VALUES ($1, $2, $3);
COMMIT; -- ஏதாவது தவறு என்றால் ROLLBACK
```

## Edit lock

```sql
UPDATE products SET ..., version = version + 1 WHERE id = $11 AND version = $12 RETURNING id;
-- row வரவில்லை என்றால்: வேறு யாரோ மாற்றிவிட்டார்கள் (409)
```

## Notifications — `api/notifications`

| API | Query |
|-----|-------|
| GET `/notifications` | `SELECT ... FROM notifications WHERE permission = ANY($1) ORDER BY id DESC LIMIT 20` |
| PUT `/notifications/read-all` | `UPDATE notifications SET is_read = TRUE WHERE permission = ANY($1)` |

Screen ஒவ்வொரு 10 வினாடிக்கும் ஒரு முறை புது notification-ஐ எடுக்கும்.

## Profile — `api/auth`

| API | Query |
|-----|-------|
| GET `/auth/me` | `users JOIN roles` (password_hash அனுப்பப்படாது) |
| PUT `/auth/profile` `{mobile, address, pincode}` | `UPDATE users SET mobile = $1, address = $2, pincode = $3 WHERE id = $4` |

`06_orders.sql` `users` table-இல் `mobile, address, pincode` column-களை சேர்க்கும்.

## Order timeline

PUT `/orders/:id/status` status-ஐ மாற்றும்போது:

```sql
UPDATE orders
SET status = $1, payment_status = $2,
    history = history || jsonb_build_array(jsonb_build_object('status', $1::text, 'at', NOW()))
WHERE id = $3;
```

## Reviews (`products.reviews` JSON column)

| API | யார் | Query |
|-----|------|-------|
| GET `/public/products/:id/reviews` | எல்லோரும் | `SELECT reviews FROM products WHERE id = $1` |
| POST `/reviews` `{product_id, rating, comment}` | customer | `UPDATE products SET reviews = புது review || பழைய reviews (இவருடையது தவிர) WHERE id = $1` |

ஒரு பக்கத்தைத் திறந்ததும் அதன் alerts: PUT `/notifications/read-all` `{link: "/admin/orders"}` → `... WHERE permission = ANY($1) AND link = $2`

## Tokens — `api/auth`

| API | வேலை |
|-----|------|
| POST `/auth/login`, `/auth/register` | `{token, refresh_token}` தரும் |
| POST `/auth/refresh` `{refresh_token}` | `SELECT 1 FROM users WHERE id = $1 AND is_active = TRUE`, புது இரண்டு token |

Logout: browser-இல் token-களை நீக்குவது மட்டும்.

Checkout delivery details-ஐ profile-லும் சேமிக்கும்: `UPDATE users SET mobile = $1, address = $2, pincode = $3 WHERE id = $4`

Orders list (address `users`-இலிருந்து):

```sql
SELECT o.*, u.mobile, u.address, u.pincode
FROM orders o JOIN users u ON u.id = o.user_id
ORDER BY o.id DESC;
```
