'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { formatPrice, type ProductWithCategory } from '@/lib/types';
import { ProductDetailDialog } from '@/components/menu/product-detail-dialog';

export function ProductCard({ product }: { product: ProductWithCategory }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        aria-label={`View details for ${product.name}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : null}
          {product.category?.name ? (
            <Badge
              variant="secondary"
              className="absolute left-3 top-3 bg-background/90 backdrop-blur"
            >
              {product.category.name}
            </Badge>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <h3 className="font-display text-lg font-semibold leading-tight">
            {product.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
            {product.description}
          </p>

          <div className="mt-4 flex items-center justify-between">
            <span className="font-display text-xl font-semibold text-primary">
              {formatPrice(product.price_cents)}
            </span>
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground transition-colors group-hover:text-primary">
              View details
            </span>
          </div>
        </div>
      </button>

      <ProductDetailDialog
        product={product}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
