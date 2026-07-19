-- Add optional product detail fields for the product detail modal.
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS calories int,
  ADD COLUMN IF NOT EXISTS prep_time_minutes int,
  ADD COLUMN IF NOT EXISTS ingredients text;

-- Backfill reasonable defaults for existing rows so the modal has content.
UPDATE products
SET
  calories = COALESCE(calories, 120),
  prep_time_minutes = COALESCE(prep_time_minutes, 5),
  ingredients = COALESCE(
    ingredients,
    'Freshly roasted beans, filtered water, crafted by our baristas.'
  )
WHERE calories IS NULL OR prep_time_minutes IS NULL OR ingredients IS NULL;
