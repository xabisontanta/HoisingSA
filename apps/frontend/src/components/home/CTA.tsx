import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

export function CTA() {
  return (
    <section className="section-padding bg-gradient-to-r from-primary-600 to-secondary-600">
      <div className="container-custom text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
          Ready to Find Your Perfect Home?
        </h2>
        <p className="text-lg text-primary-100 mb-8 max-w-2xl mx-auto">
          Join thousands of South Africans who have found quality, affordable housing through our platform
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/search"
            className="btn-secondary btn-lg inline-flex items-center space-x-2"
          >
            <span>Browse Properties</span>
            <ArrowRightIcon className="w-5 h-5" />
          </Link>
          <Link
            href="/landlord/create"
            className="btn-outline btn-lg text-white border-white hover:bg-white hover:text-primary-600"
          >
            List Your Property
          </Link>
        </div>
      </div>
    </section>
  );
}
