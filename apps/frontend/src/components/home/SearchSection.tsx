'use client';

import Link from 'next/link';
import { 
  HomeIcon,
  BuildingOfficeIcon,
  BuildingStorefrontIcon,
  HomeModernIcon
} from '@heroicons/react/24/outline';

const propertyTypes = [
  {
    type: 'FLAT',
    name: 'Flats',
    description: 'Modern apartments and flats in urban areas',
    icon: BuildingOfficeIcon,
    color: 'property-flat',
    count: '450+',
    priceRange: 'R3,000 - R15,000',
  },
  {
    type: 'BACKROOM',
    name: 'Backrooms',
    description: 'Private rooms with own entrance',
    icon: HomeIcon,
    color: 'property-backroom',
    count: '320+',
    priceRange: 'R1,500 - R5,000',
  },
  {
    type: 'SHACK',
    name: 'Shacks',
    description: 'Quality informal settlements',
    icon: HomeModernIcon,
    color: 'property-shack',
    count: '280+',
    priceRange: 'R500 - R2,500',
  },
  {
    type: 'HOUSE',
    name: 'Houses',
    description: 'Full houses for rent',
    icon: BuildingStorefrontIcon,
    color: 'property-house',
    count: '150+',
    priceRange: 'R5,000 - R25,000',
  },
];

export function SearchSection() {
  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
            Browse by Property Type
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Find the perfect home that fits your budget and lifestyle across South Africa
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {propertyTypes.map((property) => {
            const IconComponent = property.icon;
            return (
              <Link
                key={property.type}
                href={`/search?type=${property.type}`}
                className="card-hover p-6 group"
              >
                <div className="text-center">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${property.color} group-hover:scale-110 transition-transform duration-200`}>
                    <IconComponent className="w-8 h-8" />
                  </div>
                  
                  <h3 className="text-xl font-semibold text-neutral-900 mb-2">
                    {property.name}
                  </h3>
                  
                  <p className="text-neutral-600 text-sm mb-4 leading-relaxed">
                    {property.description}
                  </p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-neutral-500">Available:</span>
                      <span className="font-medium text-primary-600">{property.count}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-neutral-500">Price Range:</span>
                      <span className="font-medium text-neutral-900">{property.priceRange}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Popular locations */}
        <div className="mt-16">
          <h3 className="text-2xl font-bold text-neutral-900 text-center mb-8">
            Popular Locations
          </h3>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: 'Cape Town', count: '320' },
              { name: 'Johannesburg', count: '280' },
              { name: 'Durban', count: '190' },
              { name: 'Pretoria', count: '150' },
              { name: 'Port Elizabeth', count: '95' },
              { name: 'Bloemfontein', count: '75' },
            ].map((location) => (
              <Link
                key={location.name}
                href={`/search?location=${encodeURIComponent(location.name)}`}
                className="card-hover p-4 text-center group"
              >
                <div className="text-lg font-semibold text-neutral-900 mb-1 group-hover:text-primary-600 transition-colors duration-200">
                  {location.name}
                </div>
                <div className="text-sm text-neutral-500">
                  {location.count} properties
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
