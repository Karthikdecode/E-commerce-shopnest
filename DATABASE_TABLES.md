# ShopNest — Database Tables

Database: `shopnest` · Schema: `shopnest` · **மொத்தம் 10 tables**

| # | Table | எதற்கு | Columns |
|---|-------|--------|---------|
| 1 | `masterdata` | Dynamic values (status, stock label, user type) | id, domain, key, display_text, value, color, display_order, is_active, is_system |
| 2 | `roles` | Role (Super Admin, Store Manager, Customer) | id, code, name |
| 3 | `permissions` | ஒவ்வொரு action (`products:create`) | id, code, module, action |
| 4 | `role_permissions` | எந்த role-க்கு எந்த permission | role_id, permission_id |
| 5 | `users` | Admin + Customer login | id, name, email, password_hash, user_type, role_id, is_active, created_at |
| 6 | `brands` | Brand dropdown | id, name, created_at |
| 7 | `categories` | Category + sub-category | id, name, parent_id, created_at |
| 8 | `products` | Product விவரம் | id, name, sku, brand_id, category_id, price, stock, description, image_path, status, created_at, updated_at |

## Relationship

```
roles ──< role_permissions >── permissions
roles ──< users
brands ──< products >── categories
categories ──< categories (parent_id: Electronics → Mobiles)
```

`users.user_type` மற்றும் `products.status` — `masterdata`-இல் உள்ள `key` value-ஐ வைத்திருக்கும்.

## Create செய்யும் முறை (pgAdmin)

1. `postgres` database-இல் run: `CREATE DATABASE shopnest;`
2. `shopnest` database-இல் Query Tool திறந்து [database/01_tables.sql](database/01_tables.sql) run
3. பிறகு [database/02_seed.sql](database/02_seed.sql) run (roles, permissions, masterdata, 2 admin logins)
4. Electronics sample products வேண்டுமென்றால் [database/03_electronics_data.sql](database/03_electronics_data.sql) run

## Sample logins (password: `Admin@123`)

| Email | Role | பார்க்க முடிவது |
|-------|------|----------------|
| admin@shopnest.in | Super Admin | எல்லாம் |
| manager@shopnest.in | Store Manager | Products, Brands, Categories மட்டும் |

Customer account: store-இல் Register பண்ணவும்.

## Orders — [database/06_orders.sql](database/06_orders.sql)

| # | Table | எதற்கு | Columns |
|---|-------|--------|---------|
| 9 | `orders` | Customer order | id, user_id, full_name, items (JSON), total, payment_method, payment_status, status, created_at |
| 10 | `notifications` | Admin alerts | id, message, link, permission, is_read, created_at |

`products` table-இல் ஒரு புது column: `version` (edit lock).
Cart-க்கு table இல்லை; browser-இல் (`localStorage`) இருக்கும்.

**எதை run பண்ண வேண்டும்?**
- ஏற்கனவே database இருந்தால்: `06_orders.sql` **மட்டும்**, ஒரு முறை.
- புது database என்றால்: `01`, `02`, `03`, `06`. (`04`, `05` பழைய database-ஐ upgrade செய்ய மட்டுமே.)

## Order timeline — [database/07_order_history.sql](database/07_order_history.sql)

`orders.history` (JSON): ஒவ்வொரு status-உம் நடந்த நேரம். `06`-க்குப் பிறகு ஒரு முறை run பண்ணவும்.

## Product tabs — [database/08_product_tabs.sql](database/08_product_tabs.sql)

புது table இல்லை. `products`-இல் 4 column: `specifications`, `delivery_info`, `return_policy`, `reviews` (JSON).

## Order address — [database/10_order_address_from_users.sql](database/10_order_address_from_users.sql)

Mobile, address, pincode `users` table-இல் மட்டும். `orders`-இல் அந்த 3 column நீக்கப்படும். `08`-க்குப் பிறகு ஒரு முறை run பண்ணவும்.
