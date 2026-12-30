-- Add JSONB images array column to shopnest.products and backfill from image_path.

BEGIN;

ALTER TABLE shopnest.products
  ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE shopnest.products
SET images = jsonb_build_array(image_path)
WHERE jsonb_array_length(images) = 0;

COMMIT;
