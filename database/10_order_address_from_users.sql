-- Orders show the customer's mobile, address and pincode from the users table.
-- Run ONCE. It DELETES those three columns from orders; this cannot be undone.
BEGIN;

-- First keep the data: copy each customer's latest order address into users (only where empty).
UPDATE shopnest.users u
SET mobile  = COALESCE(u.mobile,  o.mobile),
    address = COALESCE(u.address, o.address),
    pincode = COALESCE(u.pincode, o.pincode)
FROM (SELECT DISTINCT ON (user_id) user_id, mobile, address, pincode
      FROM shopnest.orders ORDER BY user_id, id DESC) o
WHERE u.id = o.user_id;

ALTER TABLE shopnest.orders
  DROP COLUMN mobile,
  DROP COLUMN address,
  DROP COLUMN pincode;

COMMIT;
