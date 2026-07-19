import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import type { CheckoutPayload } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<CheckoutPayload>;

    const customer_name = (body.customer_name || '').trim();
    const customer_email = (body.customer_email || '').trim();
    const customer_phone = (body.customer_phone || '').trim();
    const delivery_address = (body.delivery_address || '').trim();
    const notes = (body.notes || '').trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customer_name) {
      return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer_email)) {
      return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }

    for (const item of items) {
      if (
        !item.product_id ||
        !item.name ||
        typeof item.unit_price_cents !== 'number' ||
        item.unit_price_cents < 0 ||
        typeof item.quantity !== 'number' ||
        item.quantity <= 0
      ) {
        return NextResponse.json({ error: 'Invalid cart item detected.' }, { status: 400 });
      }
    }

    const total_cents = items.reduce(
      (sum, i) => sum + i.unit_price_cents * i.quantity,
      0
    );

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_name,
        customer_email,
        customer_phone,
        delivery_address,
        notes,
        total_cents,
        status: 'pending',
      })
      .select('id, customer_name, customer_email, total_cents, status, created_at')
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: 'Failed to create order.', detail: orderError?.message },
        { status: 500 }
      );
    }

    const orderItems = items.map((i) => ({
      order_id: order.id,
      product_id: i.product_id,
      product_name: i.name,
      unit_price_cents: i.unit_price_cents,
      quantity: i.quantity,
      subtotal_cents: i.unit_price_cents * i.quantity,
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);

    if (itemsError) {
      await supabase.from('orders').delete().eq('id', order.id);
      return NextResponse.json(
        { error: 'Failed to save order items.', detail: itemsError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ order });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: 'Server error', detail: message }, { status: 500 });
  }
}
