-- Order timeline. Run ONCE, after 06_orders.sql. Existing orders are kept.
BEGIN;

-- [{ "status": "PLACED", "at": "2026-12-29T10:15:00+05:30" }, ...]
ALTER TABLE shopnest.orders ADD COLUMN history JSONB;

-- Old orders: we only know when they were placed.
UPDATE shopnest.orders
SET history = jsonb_build_array(jsonb_build_object('status', 'PLACED', 'at', created_at));

-- New orders get the "PLACED" entry automatically.
ALTER TABLE shopnest.orders
  ALTER COLUMN history SET DEFAULT jsonb_build_array(jsonb_build_object('status', 'PLACED', 'at', NOW())),
  ALTER COLUMN history SET NOT NULL;

COMMIT;
