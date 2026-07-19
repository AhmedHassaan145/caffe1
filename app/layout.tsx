import './globals.css';
import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { CartProvider } from '@/lib/cart/cart-context';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Roast & Co. — Specialty Coffee, Brewed With Care',
  description:
    'Order your favorite coffee, cold brew, tea, and pastries for pickup or delivery.',
  openGraph: {
    title: 'Roast & Co. — Specialty Coffee',
    description:
      'Order your favorite coffee, cold brew, tea, and pastries for pickup or delivery.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
