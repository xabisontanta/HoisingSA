import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Housing Listings SA - Find Your Perfect Home in South Africa',
  description: 'Discover affordable flats, backrooms, and quality informal settlements across South Africa. ML-powered quality assessment, verified landlords, and local payment options.',
  keywords: 'housing, rental, south africa, flats, backrooms, shacks, informal settlements, affordable housing',
  authors: [{ name: 'Housing Listings SA' }],
  creator: 'Housing Listings SA',
  publisher: 'Housing Listings SA',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'Housing Listings SA - Find Your Perfect Home',
    description: 'Discover affordable housing across South Africa with ML-powered quality assessment',
    url: '/',
    siteName: 'Housing Listings SA',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Housing Listings SA',
      },
    ],
    locale: 'en_ZA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Housing Listings SA - Find Your Perfect Home',
    description: 'Discover affordable housing across South Africa',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
