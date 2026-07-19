export type Category = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
};

export type Product = {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price_cents: number;
  image_url: string;
  available: boolean;
  sort_order: number;
  created_at: string;
  calories: number | null;
  prep_time_minutes: number | null;
  ingredients: string | null;
};

export type ProductWithCategory = Product & {
  category?: Pick<Category, 'id' | 'name' | 'slug'>;
};

export type CartItem = {
  product_id: string;
  name: string;
  unit_price_cents: number;
  image_url: string;
  quantity: number;
};

export type CheckoutPayload = {
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  delivery_address?: string;
  notes?: string;
  items: Array<{
    product_id: string;
    name: string;
    unit_price_cents: number;
    quantity: number;
  }>;
};

export type Order = {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  notes: string;
  status: string;
  total_cents: number;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price_cents: number;
  quantity: number;
  subtotal_cents: number;
};

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
