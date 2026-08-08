import type { Metadata } from 'next';
import HeroSection from '@/components/home/HeroSection';
import TrustBanner from '@/components/home/TrustBanner';
import StatsChart from '@/components/home/StatsChart';
import FeaturedProducts from '@/components/home/FeaturedProducts';

export const metadata: Metadata = {
  title: 'Zenva — Appareils de Coiffure et Beauté',
  description: "Découvrez notre collection premium d'appareils de coiffure, brosses lissantes et accessoires de beauté chez Zenva.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustBanner />
      <StatsChart />
      <FeaturedProducts />
    </>
  );
}
