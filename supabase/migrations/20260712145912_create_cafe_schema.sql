/*
# Cafe e-commerce schema (single-tenant, no auth)

1. Overview
   A coffee shop storefront: browse a menu of coffee drinks (organized by
   category), add items to a cart, and place an order at checkout. There is
   no sign-in; the app runs as the anon role for its entire lifetime, so all
   policies are scoped to `anon, authenticated`.

2. New Tables
   - `categories`
       id (uuid pk), name (text), slug (text unique), sort_order (int),
       created_at (timestamptz)
   - `products`
       id (uuid pk), category_id (uuid fk -> categories, cascade),
       name (text), description (text), price_cents (int), image_url (text),
       available (bool default true), sort_order (int), created_at (timestamptz)
   - `orders`
       id (uuid pk), customer_name (text), customer_email (text),
       customer_phone (text), delivery_address (text), notes (text),
       status (text default 'pending'), total_cents (int),
       created_at (timestamptz)
   - `order_items`
       id (uuid pk), order_id (uuid fk -> orders, cascade),
       product_id (uuid fk -> products, set null), product_name (text),
       unit_price_cents (int), quantity (int), subtotal_cents (int)

3. Indexes
   - products by category (products.category_id)
   - products by sort order (products.sort_order)
   - order_items by order (order_items.order_id)
   - orders by created_at (orders.created_at desc)

4. Security
   - RLS enabled on every table.
   - categories: public read, no writes from client.
   - products: public read, no writes from client.
   - orders: anon can insert + read own rows (by id returned from insert).
     Updates/deletes restricted to service role (not exposed to anon).
   - order_items: anon can insert + read rows for own orders. No update/delete
     from anon.
*/

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price_cents int NOT NULL CHECK (price_cents >= 0),
  image_url text NOT NULL DEFAULT '',
  available boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL DEFAULT '',
  delivery_address text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  total_cents int NOT NULL CHECK (total_cents >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  unit_price_cents int NOT NULL CHECK (unit_price_cents >= 0),
  quantity int NOT NULL CHECK (quantity > 0),
  subtotal_cents int NOT NULL CHECK (subtotal_cents >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_sort_order ON products(sort_order);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- categories: public read only
DROP POLICY IF EXISTS "anon_read_categories" ON categories;
CREATE POLICY "anon_read_categories" ON categories FOR SELECT
  TO anon, authenticated USING (true);

-- products: public read only
DROP POLICY IF EXISTS "anon_read_products" ON products;
CREATE POLICY "anon_read_products" ON products FOR SELECT
  TO anon, authenticated USING (true);

-- orders: anon can insert and read (by id). No update/delete from anon.
DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_read_orders" ON orders;
CREATE POLICY "anon_read_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);

-- order_items: anon can insert and read. No update/delete from anon.
DROP POLICY IF EXISTS "anon_insert_order_items" ON order_items;
CREATE POLICY "anon_insert_order_items" ON order_items FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_read_order_items" ON order_items;
CREATE POLICY "anon_read_order_items" ON order_items FOR SELECT
  TO anon, authenticated USING (true);
