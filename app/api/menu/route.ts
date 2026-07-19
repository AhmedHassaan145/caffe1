import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import type { ProductWithCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { data: categories, error: catError } = await supabase
      .from('categories')
      .select('id, name, slug, sort_order')
      .order('sort_order', { ascending: true });

    if (catError) {
      return NextResponse.json(
        { error: 'Failed to load categories', detail: catError.message },
        { status: 500 }
      );
    }

    const { data: products, error: prodError } = await supabase
      .from('products')
      .select('id, category_id, name, description, price_cents, image_url, available, sort_order, created_at, calories, prep_time_minutes, ingredients')
      .eq('available', true)
      .order('sort_order', { ascending: true });

    if (prodError) {
      return NextResponse.json(
        { error: 'Failed to load products', detail: prodError.message },
        { status: 500 }
      );
    }

    const catMap = new Map((categories ?? []).map((c) => [c.id, c]));
    const productsWithCategory: ProductWithCategory[] = (products ?? []).map((p) => ({
      ...p,
      category: catMap.get(p.category_id),
    }));

    return NextResponse.json({
      categories: categories ?? [],
      products: productsWithCategory,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: 'Server error', detail: message }, { status: 500 });
  }
}
