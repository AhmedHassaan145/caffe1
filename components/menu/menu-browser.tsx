'use client';

import { useEffect, useMemo, useState } from 'react';
import { Coffee, Loader2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/menu/product-card';
import type { Category, ProductWithCategory } from '@/lib/types';

type MenuResponse = {
  categories: Category[];
  products: ProductWithCategory[];
};

export function MenuBrowser({
  initialData,
}: {
  initialData: MenuResponse | null;
}) {
  const [data, setData] = useState<MenuResponse | null>(initialData);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);
  const [activeSlug, setActiveSlug] = useState<string>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (initialData) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/menu', { cache: 'no-store' });
        if (!res.ok) throw new Error(`Failed (${res.status})`);
        const json = (await res.json()) as MenuResponse;
        if (!cancelled) setData(json);
      } catch (err) {
        if (!cancelled)
          setError(err instanceof Error ? err.message : 'Failed to load menu.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialData]);

  const categories = useMemo(
    () => [
      { id: 'all', name: 'All', slug: 'all', sort_order: 0, created_at: '' },
      ...(data?.categories ?? []),
    ],
    [data]
  );

  const filtered = useMemo(() => {
    const list = data?.products ?? [];
    return list.filter((p) => {
      const matchesCat =
        activeSlug === 'all' || p.category?.slug === activeSlug;
      const matchesQuery =
        !query.trim() ||
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [data, activeSlug, query]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p>Brewing the menu…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <p className="text-destructive">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Button
              key={c.id}
              variant={activeSlug === c.slug ? 'default' : 'outline'}
              size="sm"
              className="rounded-full"
              onClick={() => setActiveSlug(c.slug)}
            >
              {c.name}
            </Button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search drinks…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center text-muted-foreground">
          <Coffee className="h-10 w-10" />
          <p>No drinks match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
