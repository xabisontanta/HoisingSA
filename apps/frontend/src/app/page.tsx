import { Metadata } from 'next';
import { Hero } from '@/components/home/Hero';
import { SearchSection } from '@/components/home/SearchSection';
import { FeaturedListings } from '@/components/home/FeaturedListings';
import { Features } from '@/components/home/Features';
import { Stats } from '@/components/home/Stats';
import { Testimonials } from '@/components/home/Testimonials';
import { CTA } from '@/components/home/CTA';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Housing Listings SA - Find Affordable Housing in South Africa',
  description: 'Discover quality flats, backrooms, and informal settlements across South Africa. ML-powered quality assessment, verified landlords, and secure local payments.',
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <Hero />
        <SearchSection />
        <FeaturedListings />
        <Features />
        <Stats />
        <Testimonials />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
