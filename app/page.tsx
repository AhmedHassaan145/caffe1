import { Coffee, Leaf, Clock, MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import type { Category, ProductWithCategory } from '@/lib/types';
import { SiteHeader } from '@/components/site-header';
import { MenuBrowser } from '@/components/menu/menu-browser';
import { Branches } from '@/components/branches/branches';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let initialData: {
    categories: Category[];
    products: ProductWithCategory[];
  } | null = null;
  let fetchError: string | null = null;

  try {
    const [{ data: categories, error: catError }, { data: products, error: prodError }] =
      await Promise.all([
        supabase
          .from('categories')
          .select('id, name, slug, sort_order, created_at')
          .order('sort_order', { ascending: true }),
        supabase
          .from('products')
          .select(
            'id, category_id, name, description, price_cents, image_url, available, sort_order, created_at, calories, prep_time_minutes, ingredients'
          )
          .eq('available', true)
          .order('sort_order', { ascending: true }),
      ]);

    if (catError || prodError) {
      fetchError = catError?.message || prodError?.message || 'Unknown error';
    } else {
      const catMap = new Map((categories ?? []).map((c) => [c.id, c]));
      initialData = {
        categories: categories ?? [],
        products: (products ?? []).map((p) => ({
          ...p,
          category: catMap.get(p.category_id),
        })),
      };
    }
  } catch (e) {
    fetchError = e instanceof Error ? e.message : 'Failed to load menu.';
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-secondary/60 to-background">
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,hsl(var(--accent)/0.18),transparent)]" />
          <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground backdrop-blur">
                <Leaf className="h-3.5 w-3.5 text-success" />
                Single-origin, roasted weekly
              </span>
              <h1 className="mt-6 font-display text-4xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl md:text-6xl">
                Coffee worth slowing down for.
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground text-balance sm:text-lg">
                Order ahead from our full menu of espresso, cold brew, loose-leaf
                tea, and fresh pastries. Pickup or delivery — ready when you are.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href="#menu"
                  className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
                >
                  Browse the menu
                </a>
                <a
                  href="#visit"
                  className="inline-flex h-11 items-center justify-center rounded-md border border-input bg-background px-8 text-sm font-medium transition-colors hover:bg-accent/10"
                >
                  Find our cafe
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Feature strip */}
        <section className="border-b border-border bg-card">
          <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-border px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
            {[
              {
                icon: Coffee,
                title: 'Small-batch roasted',
                text: 'Beans roasted in-house every week for peak freshness.',
              },
              {
                icon: Clock,
                title: 'Ready in 5 minutes',
                text: 'Order ahead and skip the line at pickup.',
              },
              {
                icon: MapPin,
                title: 'Local & delivered',
                text: 'Free delivery within 3 km of our roastery.',
              },
            ].map((f) => (
              <div
                key={f.title}
                className="flex items-start gap-3 px-2 py-6 sm:px-6"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <f.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-medium">{f.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Menu */}
        <section id="menu" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Our Menu
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
              Crafted by our baristas using seasonal ingredients. Filter by
              category or search for your favorite.
            </p>
          </div>

          {fetchError && !initialData ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center text-sm text-destructive">
              We couldn&apos;t load the menu right now. {fetchError}
            </div>
          ) : (
            <MenuBrowser initialData={initialData} />
          )}
        </section>

        {/* About */}
        <section id="about" className="border-y border-border bg-secondary/40">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Roasted with intention, served with care.
              </h2>
              <p className="mt-4 text-muted-foreground">
                Roast &amp; Co. started as a single espresso machine in a corner
                shop. Today we source beans directly from growers across East
                Africa and Latin America, roast them in small batches, and pour
                every cup with the same attention to craft.
              </p>
              <p className="mt-3 text-muted-foreground">
                Every order you place supports fair-trade farmers and our team
                of career baristas.
              </p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg"
                alt="Barista pouring espresso"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Branches */}
        <section id="visit" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <Branches />
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Coffee className="h-4 w-4" />
            </span>
            <span className="font-display font-semibold text-foreground">
              Roast &amp; Co.
            </span>
          </div>
          <p>© {new Date().getFullYear()} Roast &amp; Co. — All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
