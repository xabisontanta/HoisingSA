import { StarIcon } from '@heroicons/react/24/solid';

const testimonials = [
  {
    name: 'Thabo Mthembu',
    role: 'Tenant',
    location: 'Johannesburg',
    content: 'Found my perfect backroom through Housing SA. The ML quality assessment gave me confidence in my choice.',
    rating: 5,
    avatar: '/api/placeholder/64/64',
  },
  {
    name: 'Sarah van der Merwe',
    role: 'Landlord',
    location: 'Cape Town',
    content: 'As a landlord, I love how easy it is to list properties and the verification process builds trust with tenants.',
    rating: 5,
    avatar: '/api/placeholder/64/64',
  },
  {
    name: 'Nomsa Dlamini',
    role: 'Tenant',
    location: 'Durban',
    content: 'The local payment options made it so easy to secure my flat. Great platform for South African renters!',
    rating: 5,
    avatar: '/api/placeholder/64/64',
  },
];

export function Testimonials() {
  return (
    <section className="section-padding bg-neutral-50">
      <div className="container-custom">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
            What Our Users Say
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Real stories from landlords and tenants across South Africa
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div key={testimonial.name} className="card p-6">
              <div className="flex items-center space-x-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <StarIcon key={i} className="w-5 h-5 text-yellow-400" />
                ))}
              </div>
              
              <blockquote className="text-neutral-700 mb-6 leading-relaxed">
                "{testimonial.content}"
              </blockquote>
              
              <div className="flex items-center space-x-3">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full bg-neutral-200"
                />
                <div>
                  <div className="font-semibold text-neutral-900">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-neutral-600">
                    {testimonial.role} • {testimonial.location}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
