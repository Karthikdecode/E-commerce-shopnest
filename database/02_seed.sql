-- Required starting data (masterdata, roles, permissions, and 2 admin logins).
-- Run once, after 01_tables.sql. Brands, categories, and products start empty (add via UI).

INSERT INTO shopnest.masterdata (domain, key, display_text, value, color, display_order, is_system) VALUES
  ('USER_TYPE',      'ADMIN',        'Admin',            NULL, NULL,      1, TRUE),
  ('USER_TYPE',      'CUSTOMER',     'Customer',         NULL, NULL,      2, TRUE),
  ('PRODUCT_STATUS', 'ACTIVE',       'Active',           NULL, 'success', 1, TRUE),
  ('PRODUCT_STATUS', 'INACTIVE',     'Inactive',         NULL, 'default', 2, TRUE),
  ('STOCK_STATUS',   'IN_STOCK',     'In stock',         NULL, 'success', 1, TRUE),
  ('STOCK_STATUS',   'LOW_STOCK',    'Low stock',        '5',  'warning', 2, TRUE), -- value = low stock limit
  ('STOCK_STATUS',   'OUT_OF_STOCK', 'Out of stock',     NULL, 'error',   3, TRUE),
  ('PAYMENT_METHOD', 'COD',          'Cash on delivery', NULL, NULL,      1, TRUE),
  ('PAYMENT_METHOD', 'UPI',          'UPI',              NULL, NULL,      2, TRUE),
  ('PAYMENT_METHOD', 'CARD',         'Card',             NULL, NULL,      3, TRUE),
  ('ORDER_STATUS',   'PLACED',       'Placed',           NULL, 'info',    1, TRUE),
  ('ORDER_STATUS',   'PACKED',       'Packed',           NULL, 'primary', 2, TRUE),
  ('ORDER_STATUS',   'SHIPPED',      'Shipped',          NULL, 'warning', 3, TRUE),
  ('ORDER_STATUS',   'DELIVERED',    'Delivered',        NULL, 'success', 4, TRUE),
  ('ORDER_STATUS',   'CANCELLED',    'Cancelled',        NULL, 'error',   5, TRUE);

INSERT INTO shopnest.roles (code, name) VALUES
  ('SUPER_ADMIN',   'Super Admin'),
  ('STORE_MANAGER', 'Store Manager'),
  ('CUSTOMER',      'Customer');

INSERT INTO shopnest.permissions (code, module, action)
SELECT c, split_part(c, ':', 1), split_part(c, ':', 2)
FROM unnest(ARRAY[
  'products:view',   'products:create',   'products:edit',   'products:delete',
  'brands:view',     'brands:create',     'brands:edit',     'brands:delete',
  'categories:view', 'categories:create', 'categories:edit', 'categories:delete',
  'masterdata:view', 'masterdata:edit',
  'users:view',      'users:edit',
  'roles:view',      'roles:edit',
  'orders:view',     'orders:edit'
]) AS c;

-- Super Admin gets everything.
INSERT INTO shopnest.role_permissions (role_id, role_name, permissions)
SELECT r.id, r.name, COALESCE(jsonb_agg(p.code ORDER BY p.id), '[]'::jsonb)
FROM shopnest.roles r, shopnest.permissions p
WHERE r.code = 'SUPER_ADMIN'
GROUP BY r.id, r.name;

-- Store Manager: products, brands, categories, and orders.
INSERT INTO shopnest.role_permissions (role_id, role_name, permissions)
SELECT r.id, r.name, COALESCE(jsonb_agg(p.code ORDER BY p.id), '[]'::jsonb)
FROM shopnest.roles r, shopnest.permissions p
WHERE r.code = 'STORE_MANAGER' AND p.module IN ('products', 'brands', 'categories', 'orders')
GROUP BY r.id, r.name;

-- Sample logins. Password for both: Admin@123
INSERT INTO shopnest.users (name, email, password_hash, user_type, role_id) VALUES
  ('Super Admin', 'admin@shopnest.in', '$2b$10$v0Ty1wX9X9/uZHgNLZUF8uhN0Enmgtl9gETn91FV.tIsfCW5RQPu2', 'ADMIN',
   (SELECT id FROM shopnest.roles WHERE code = 'SUPER_ADMIN')),
  ('Store Manager', 'manager@shopnest.in', '$2b$10$v0Ty1wX9X9/uZHgNLZUF8uhN0Enmgtl9gETn91FV.tIsfCW5RQPu2', 'ADMIN',
   (SELECT id FROM shopnest.roles WHERE code = 'STORE_MANAGER'));
