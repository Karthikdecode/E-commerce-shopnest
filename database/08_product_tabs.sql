-- Specifications, delivery, returns and reviews, all inside the products table.
-- Run ONCE, after 07. Existing data is kept.
BEGIN;

ALTER TABLE shopnest.products
  ADD COLUMN specifications TEXT  NOT NULL DEFAULT '',          -- one "Name: value" per line
  ADD COLUMN delivery_info  TEXT  NOT NULL DEFAULT 'Delivered in 3 to 5 working days
Free delivery on all orders
Cash on delivery available',
  ADD COLUMN return_policy  TEXT  NOT NULL DEFAULT '7 day return for damaged items
Keep the original box and bill
Refund in 5 working days after pickup',
  ADD COLUMN reviews        JSONB NOT NULL DEFAULT '[]'::jsonb; -- [{user_id, name, rating, comment, created_at}]

-- Example specifications for the sample products.
UPDATE shopnest.products SET specifications = 'Display: 6.6 inch
RAM: 6 GB
Storage: 128 GB
Battery: 6000 mAh' WHERE sku LIKE 'MOB-SAM-%-10001';
UPDATE shopnest.products SET specifications = 'Display: AMOLED
Camera: 108 MP
RAM: 8 GB' WHERE sku LIKE 'MOB-%-10002';
UPDATE shopnest.products SET specifications = 'Processor: Intel i3
RAM: 8 GB
Storage: 512 GB SSD' WHERE sku LIKE 'LAP-%-10003';
UPDATE shopnest.products SET specifications = 'Processor: Intel i5
RAM: 16 GB
Storage: 512 GB SSD' WHERE sku LIKE 'LAP-%-10004';
UPDATE shopnest.products SET specifications = 'Type: Wireless on-ear
Playback: 15 hours' WHERE sku LIKE 'HEA-%-10005';
UPDATE shopnest.products SET specifications = 'Type: Wireless
Battery: up to 50 hours' WHERE sku LIKE 'HEA-%-10006';
UPDATE shopnest.products SET specifications = 'Screen: 43 inch 4K
HDMI ports: 3' WHERE sku LIKE 'TEL-%-10007';
UPDATE shopnest.products SET specifications = 'Screen: 55 inch 4K
Audio: Dolby Audio' WHERE sku LIKE 'TEL-%-10008';

COMMIT;
