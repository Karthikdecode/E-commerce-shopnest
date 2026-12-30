-- Orders, notifications and edit lock. Run ONCE, after the earlier files. Existing data is not changed.
BEGIN;

-- Edit lock: goes up by 1 on every change, so an old edit screen cannot overwrite a newer change.
ALTER TABLE shopnest.products ADD COLUMN version INTEGER NOT NULL DEFAULT 1;

-- Customer profile details (filled on the "My profile" page).
ALTER TABLE shopnest.users
  ADD COLUMN mobile  VARCHAR(15),
  ADD COLUMN address VARCHAR(300),
  ADD COLUMN pincode VARCHAR(10);

CREATE TABLE shopnest.orders (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER       NOT NULL REFERENCES shopnest.users(id),
  full_name      VARCHAR(100)  NOT NULL,
  mobile         VARCHAR(15)   NOT NULL,
  address        VARCHAR(300)  NOT NULL,
  pincode        VARCHAR(10)   NOT NULL,
  items          JSONB         NOT NULL,                  -- [{product_id, name, price, qty}] copied at purchase time
  total          NUMERIC(12,2) NOT NULL,
  payment_method VARCHAR(20)   NOT NULL,                  -- masterdata PAYMENT_METHOD
  payment_status VARCHAR(20)   NOT NULL,                  -- PENDING | PAID | REFUNDED
  status         VARCHAR(20)   NOT NULL DEFAULT 'PLACED', -- masterdata ORDER_STATUS
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE shopnest.notifications (
  id         SERIAL PRIMARY KEY,
  message    VARCHAR(300) NOT NULL,
  link       VARCHAR(100) NOT NULL,        -- page to open
  permission VARCHAR(100) NOT NULL,        -- only roles with this permission see it
  is_read    BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

INSERT INTO shopnest.masterdata (domain, key, display_text, color, display_order, is_system) VALUES
  ('PAYMENT_METHOD', 'COD',       'Cash on delivery', NULL,      1, TRUE),
  ('PAYMENT_METHOD', 'UPI',       'UPI',              NULL,      2, TRUE),
  ('PAYMENT_METHOD', 'CARD',      'Card',             NULL,      3, TRUE),
  ('ORDER_STATUS',   'PLACED',    'Placed',           'info',    1, TRUE),
  ('ORDER_STATUS',   'PACKED',    'Packed',           'primary', 2, TRUE),
  ('ORDER_STATUS',   'SHIPPED',   'Shipped',          'warning', 3, TRUE),
  ('ORDER_STATUS',   'DELIVERED', 'Delivered',        'success', 4, TRUE),
  ('ORDER_STATUS',   'CANCELLED', 'Cancelled',        'error',   5, TRUE);

INSERT INTO shopnest.permissions (code, module, action) VALUES
  ('orders:view', 'orders', 'view'),
  ('orders:edit', 'orders', 'edit');

UPDATE shopnest.role_permissions
SET permissions = permissions || '["orders:view", "orders:edit"]'::jsonb
WHERE role_id IN (SELECT id FROM shopnest.roles WHERE code IN ('SUPER_ADMIN', 'STORE_MANAGER'));

COMMIT;
