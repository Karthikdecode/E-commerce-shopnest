-- Sample electronics data. Run once, after 02_seed.sql. Prices and details are examples only.

INSERT INTO shopnest.categories (name) VALUES ('Electronics');

INSERT INTO shopnest.categories (name, parent_id)
SELECT sub, (SELECT id FROM shopnest.categories WHERE name = 'Electronics')
FROM unnest(ARRAY['Mobiles', 'Laptops', 'Headphones', 'Televisions']) AS sub;

INSERT INTO shopnest.brands (name) VALUES ('Samsung'), ('Xiaomi'), ('Lenovo'), ('HP'), ('boAt'), ('Sony');

INSERT INTO shopnest.products (name, sku, brand_id, category_id, price, stock, description, image_path, images)
SELECT v.name, v.sku, b.id, c.id, v.price, v.stock, v.description, v.image_path, jsonb_build_array(v.image_path)
FROM (VALUES
  ('Galaxy M35 5G', 'MOB-SAM-GAL-10001', 'Samsung', 'Mobiles', 16999, 25, '6.6 inch display, 6 GB RAM, 128 GB storage, 6000 mAh battery.', 'samples/phone-1.svg'),
  ('Redmi Note 13', 'MOB-XIA-RED-10002', 'Xiaomi', 'Mobiles', 14999, 4, 'AMOLED display, 108 MP camera, 8 GB RAM.', 'samples/phone-2.svg'),
  ('IdeaPad Slim 3', 'LAP-LEN-IDE-10003', 'Lenovo', 'Laptops', 42990, 10, '15.6 inch Full HD, Intel i3, 8 GB RAM, 512 GB SSD.', 'samples/laptop-3.svg'),
  ('Pavilion 15', 'LAP-HPX-PAV-10004', 'HP', 'Laptops', 57990, 0, 'Intel i5, 16 GB RAM, 512 GB SSD, backlit keyboard.', 'samples/laptop-4.svg'),
  ('Rockerz 450', 'HEA-BOA-ROC-10005', 'boAt', 'Headphones', 1499, 60, 'Wireless on-ear headphones with 15 hours playback.', 'samples/headphone-5.svg'),
  ('WH-CH520', 'HEA-SON-WHC-10006', 'Sony', 'Headphones', 3990, 18, 'Wireless headphones with up to 50 hours battery life.', 'samples/headphone-6.svg'),
  ('Crystal 4K 43 inch', 'TEL-SAM-CRY-10007', 'Samsung', 'Televisions', 29990, 7, '43 inch 4K Ultra HD smart TV with 3 HDMI ports.', 'samples/tv-7.svg'),
  ('Bravia 55 inch', 'TEL-SON-BRA-10008', 'Sony', 'Televisions', 57990, 3, '55 inch 4K Google TV with Dolby Audio.', 'samples/tv-8.svg')
) AS v(name, sku, brand, category, price, stock, description, image_path)
JOIN shopnest.brands b ON b.name = v.brand
JOIN shopnest.categories c ON c.name = v.category;
