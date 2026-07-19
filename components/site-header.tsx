import Link from 'next/link';
import { Coffee } from 'lucide-react';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Coffee className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">
            Roast &amp; Co.
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
          <Link href="/#menu" className="transition-colors hover:text-foreground">
            Menu
          </Link>
          <Link
            href="/#about"
            className="transition-colors hover:text-foreground"
          >
            Our Story
          </Link>
          <Link
            href="/#visit"
            className="transition-colors hover:text-foreground"
          >
            Visit
          </Link>
        </nav>

        <div className="flex items-center gap-2" />
      </div>
    </header>
  );
}
