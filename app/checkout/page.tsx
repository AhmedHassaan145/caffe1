'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Loader2, Minus, Plus, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SiteHeader } from '@/components/site-header';
import { CartDrawer } from '@/components/cart/cart-drawer';
import { useCart } from '@/lib/cart/cart-context';
import { formatPrice, type CheckoutPayload } from '@/lib/types';

type OrderResult = {
  id: string;
  customer_name: string;
  customer_email: string;
  total_cents: number;
  status: string;
  created_at: string;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotalCents, setQuantity, removeItem, clear, hydrated } = useCart();

  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    delivery_address: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderResult | null>(null);

  const TAX_RATE = 0.08;
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + taxCents;

  useEffect(() => {
    if (order) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [order]);

  if (order) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <CartDrawer />
        <main className="flex-1">
          <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm sm:p-12">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
                <CheckCircle2 className="h-9 w-9 text-success" />
              </div>
              <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
                Order confirmed
              </h1>
              <p className="mt-2 text-muted-foreground">
                Thanks, {order.customer_name.split(' ')[0]}! We&apos;ve emailed a
                receipt to {order.customer_email}.
              </p>

              <div className="mt-8 rounded-xl border border-border bg-background p-5 text-left text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order number</span>
                  <span className="font-mono font-medium">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </span>
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="capitalize">{order.status}</span>
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total paid</span>
                  <span className="font-semibold">
                    {formatPrice(order.total_cents)}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Button asChild>
                  <Link href="/">Back to menu</Link>
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (hydrated && items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <CartDrawer />
        <main className="flex-1">
          <div className="mx-auto flex max-w-2xl flex-col items-center justify-center gap-4 px-4 py-24 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <ShoppingBag className="h-9 w-9 text-muted-foreground" />
            </div>
            <h1 className="font-display text-2xl font-semibold">
              Your cart is empty
            </h1>
            <p className="text-muted-foreground">
              Add a few drinks from the menu before checking out.
            </p>
            <Button asChild>
              <Link href="/#menu">Browse the menu</Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.customer_name.trim()) next.customer_name = 'Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email))
      next.customer_email = 'Enter a valid email.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;
    setSubmitting(true);

    const payload: CheckoutPayload = {
      customer_name: form.customer_name.trim(),
      customer_email: form.customer_email.trim(),
      customer_phone: form.customer_phone.trim(),
      delivery_address: form.delivery_address.trim(),
      notes: form.notes.trim(),
      items: items.map((i) => ({
        product_id: i.product_id,
        name: i.name,
        unit_price_cents: i.unit_price_cents,
        quantity: i.quantity,
      })),
    };

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data?.error || `Checkout failed (${res.status}).`);
        setSubmitting(false);
        return;
      }
      setOrder(data.order as OrderResult);
      clear();
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Network error. Please try again.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <CartDrawer />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Link
            href="/#menu"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue shopping
          </Link>

          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Checkout
          </h1>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-display text-xl">
                    Contact details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="customer_name">Full name</Label>
                    <Input
                      id="customer_name"
                      value={form.customer_name}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, customer_name: e.target.value }))
                      }
                      placeholder="Jordan Rivera"
                    />
                    {errors.customer_name && (
                      <p className="text-sm text-destructive">
                        {errors.customer_name}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer_email">Email</Label>
                    <Input
                      id="customer_email"
                      type="email"
                      value={form.customer_email}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, customer_email: e.target.value }))
                      }
                      placeholder="you@example.com"
                    />
                    {errors.customer_email && (
                      <p className="text-sm text-destructive">
                        {errors.customer_email}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer_phone">Phone (optional)</Label>
                    <Input
                      id="customer_phone"
                      value={form.customer_phone}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, customer_phone: e.target.value }))
                      }
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-display text-xl">
                    Delivery or pickup
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="delivery_address">
                      Delivery address (leave empty for pickup)
                    </Label>
                    <Textarea
                      id="delivery_address"
                      value={form.delivery_address}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          delivery_address: e.target.value,
                        }))
                      }
                      placeholder="123 Main St, Apt 4B, Portland, OR 97035"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Order notes (optional)</Label>
                    <Textarea
                      id="notes"
                      value={form.notes}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, notes: e.target.value }))
                      }
                      placeholder="Oat milk, extra hot, no sugar…"
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>

              {serverError && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                  {serverError}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Placing order…
                  </>
                ) : (
                  <>Place order · {formatPrice(totalCents)}</>
                )}
              </Button>
            </form>

            {/* Summary */}
            <div className="lg:sticky lg:top-20 lg:self-start">
              <Card>
                <CardHeader>
                  <CardTitle className="font-display text-xl">
                    Order summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div key={item.product_id} className="flex gap-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {item.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium leading-tight">
                              {item.name}
                            </p>
                            <button
                              onClick={() => removeItem(item.product_id)}
                              className="text-xs text-muted-foreground hover:text-destructive"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="mt-1 flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() =>
                                  setQuantity(item.product_id, item.quantity - 1)
                                }
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-6 text-center text-sm">
                                {item.quantity}
                              </span>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() =>
                                  setQuantity(item.product_id, item.quantity + 1)
                                }
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <span className="text-sm font-medium">
                              {formatPrice(item.unit_price_cents * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatPrice(subtotalCents)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax (8%)</span>
                      <span>{formatPrice(taxCents)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Delivery</span>
                      <span className="text-success">Free</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <span className="font-medium">Total</span>
                    <span className="font-display text-2xl font-semibold">
                      {formatPrice(totalCents)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
