import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import PromoBanner from '@/components/layout/PromoBanner';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import MainWrapper from '@/components/layout/MainWrapper';
import FacebookPixel from '@/components/analytics/FacebookPixel';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-outfit',
  preload: true,
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Zenva — Appareils de Coiffure et Beauté',
    template: '%s | Zenva',
  },
  description:
    "Découvrez notre collection premium d'appareils de coiffure, brosses lissantes et accessoires de beauté chez Zenva.",
  keywords: ['appareils de coiffure', 'beauté', 'brosses lissantes', 'accessoires cheveux', 'Tunisie', 'Zenva'],
  authors: [{ name: 'Zenva' }],
  openGraph: {
    title:       'Zenva — Appareils de Coiffure et Beauté',
    description: "Découvrez notre collection premium d'appareils de coiffure, brosses lissantes et accessoires de beauté chez Zenva.",
    type:        'website',
    locale:      'fr_TN',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${outfit.variable}`} suppressHydrationWarning>
      <head>
        {/* Preconnect to external origins */}
        <link rel="dns-prefetch" href="https://connect.facebook.net" />
        <FacebookPixel />
      </head>
      <body>
        <CartProvider>
          <WishlistProvider>
            <Navbar />
            <PromoBanner />
            <MainWrapper>
              {children}
            </MainWrapper>
            <Footer />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
