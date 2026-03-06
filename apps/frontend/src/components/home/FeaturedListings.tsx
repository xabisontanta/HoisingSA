'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  MapPinIcon,
  HomeIcon,
  SparklesIcon,
  BoltIcon,
  BeakerIcon,
  CheckBadgeIcon,
  StarIcon,
  HeartIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { clsx } from 'clsx';

// Mock data - in real app this would come from API
const featuredListings = [
  {
    id: '1',
    title: 'Modern 2-Bedroom Flat in Cape Town CBD',
    description: 'Beautiful modern flat with stunning city views. Close to public transport and amenities.',
    type: 'FLAT',
    price: 8500,
    deposit: 8500,
    location: 'Cape Town CBD, Western Cape',
    bedrooms: 2,
    bathrooms: 1,
    features: ['electricity', 'water', 'parking', 'security'],
    images: ['https://placehold.co/400x300/png'],
    landlord: {
      name: 'John Doe Properties',
      verified: true,
      rating: 4.5,
    },
    mlAnalysis: {
      score: 0.92,
      label: 'EXCELLENT',
    },
    isFeatured: true,
  },
  {
    id: '2',
    title: 'Cozy Backroom in Observatory',
    description: 'Private backroom with own entrance. Perfect for students or young professionals.',
    type: 'BACKROOM',
    price: 3500,
    deposit: 3500,
    location: 'Observatory, Cape Town',
    bedrooms: 1,
    bathrooms: 0, // shared
    features: ['electricity', 'water', 'wifi'],
    images: ['https://placehold.co/400x300/png'],
    landlord: {
      name: 'John Doe Properties',
      verified: true,
      rating: 4.5,
    },
    mlAnalysis: {
      score: 0.85,
      label: 'GOOD',
    },
    isFeatured: true,
  },
  {
    id: '3',
    title: 'Quality Shack in Khayelitsha',
    description: 'Well-built informal dwelling with electricity and water access. Safe and secure area.',
    type: 'SHACK',
    price: 1200,
    deposit: 600,
    location: 'Khayelitsha, Cape Town',
    bedrooms: 1,
    bathrooms: 0, // communal
    features: ['electricity', 'water_access', 'concrete_floor'],
    images: ['https://placehold.co/400x300/png'],
    landlord: {
      name: 'Sarah Smith Rentals',
      verified: true,
      rating: 4.2,
    },
    mlAnalysis: {
      score: 0.75,
      label: 'GOOD',
    },
    isFeatured: true,
  },
];

const getQualityBadgeClass = (label: string) => {
  switch (label) {
    case 'EXCELLENT':
      return 'quality-excellent';
    case 'GOOD':
      return 'quality-good';
    case 'ACCEPTABLE':
      return 'quality-acceptable';
    case 'POOR':
      return 'quality-poor';
    case 'DANGEROUS':
      return 'quality-dangerous';
    default:
      return 'badge-neutral';
  }
};

const getPropertyTypeClass = (type: string) => {
  switch (type) {
    case 'FLAT':
      return 'property-flat';
    case 'BACKROOM':
      return 'property-backroom';
    case 'SHACK':
      return 'property-shack';
    case 'HOUSE':
      return 'property-house';
    default:
      return 'badge-neutral';
  }
};

export function FeaturedListings() {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const toggleFavorite = (listingId: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(listingId)) {
      newFavorites.delete(listingId);
    } else {
      newFavorites.add(listingId);
    }
    setFavorites(newFavorites);
  };

  return (
    <section className="section-padding bg-neutral-50">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
            Featured Properties
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Hand-picked quality properties with verified landlords and ML-powered assessments
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredListings.map((listing) => (
            <div key={listing.id} className="card-hover overflow-hidden group">
              {/* Image */}
              <div className="relative h-48 bg-neutral-200">
                <Image
                  src={listing.images[0]}
                  alt={listing.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                  <span className={`badge ${getPropertyTypeClass(listing.type)}`}>
                    {listing.type}
                  </span>
                  {listing.mlAnalysis && (
                    <span className={`badge border ${getQualityBadgeClass(listing.mlAnalysis.label)}`}>
                      ML: {listing.mlAnalysis.label}
                    </span>
                  )}
                </div>

                {/* Favorite button */}
                <button
                  onClick={() => toggleFavorite(listing.id)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white transition-colors duration-200"
                  aria-label="Add to favorites"
                >
                  {favorites.has(listing.id) ? (
                    <HeartSolidIcon className="w-5 h-5 text-red-500" />
                  ) : (
                    <HeartIcon className="w-5 h-5 text-neutral-600" />
                  )}
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Price */}
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-2xl font-bold text-neutral-900">
                      R{listing.price.toLocaleString()}
                    </span>
                    <span className="text-neutral-500 text-sm ml-1">/month</span>
                  </div>
                  {listing.landlord.verified && (
                    <div className="flex items-center space-x-1 text-primary-600">
                      <CheckBadgeIcon className="w-4 h-4" />
                      <span className="text-xs font-medium">Verified</span>
                    </div>
                  )}
                </div>

                {/* Title */}
                <h3 className="text-lg font-semibold text-neutral-900 mb-2 line-clamp-2">
                  {listing.title}
                </h3>

                {/* Location */}
                <div className="flex items-center text-neutral-600 mb-3">
                  <MapPinIcon className="w-4 h-4 mr-1 flex-shrink-0" />
                  <span className="text-sm truncate">{listing.location}</span>
                </div>

                {/* Features */}
                <div className="flex items-center space-x-4 mb-4 text-sm text-neutral-600">
                  {listing.bedrooms > 0 && (
                    <div className="flex items-center space-x-1">
                      <HomeIcon className="w-4 h-4" />
                      <span>{listing.bedrooms}</span>
                    </div>
                  )}
                  {listing.bathrooms > 0 && (
                    <div className="flex items-center space-x-1">
                      <SparklesIcon className="w-4 h-4" />
                      <span>{listing.bathrooms}</span>
                    </div>
                  )}
                  {listing.features.includes('electricity') && (
                    <BoltIcon className="w-4 h-4 text-yellow-500" />
                  )}
                  {(listing.features.includes('water') || listing.features.includes('water_access')) && (
                    <BeakerIcon className="w-4 h-4 text-blue-500" />
                  )}
                </div>

                {/* Landlord info */}
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm text-neutral-600">
                    by {listing.landlord.name}
                  </div>
                  <div className="flex items-center space-x-1">
                    <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium">{listing.landlord.rating}</span>
                  </div>
                </div>

                {/* CTA */}
                <Link
                  href={`/listings/${listing.id}`}
                  className="btn-primary w-full justify-center"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* View all button */}
        <div className="text-center mt-12">
          <Link
            href="/search"
            className="btn-outline btn-lg"
          >
            View All Properties
          </Link>
        </div>
      </div>
    </section>
  );
}
