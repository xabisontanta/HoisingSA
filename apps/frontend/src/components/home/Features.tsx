import { 
  ShieldCheckIcon,
  CpuChipIcon,
  CurrencyDollarIcon,
  DevicePhoneMobileIcon,
  CheckBadgeIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const features = [
  {
    name: 'ML Quality Assessment',
    description: 'Advanced machine learning algorithms analyze property photos to assess quality and safety.',
    icon: CpuChipIcon,
  },
  {
    name: 'Verified Landlords',
    description: 'All landlords go through our verification process to ensure trustworthy listings.',
    icon: CheckBadgeIcon,
  },
  {
    name: 'Local Payments',
    description: 'Support for South African payment methods including Payfast, Paystack, and Payjust.',
    icon: CurrencyDollarIcon,
  },
  {
    name: 'Mobile Optimized',
    description: 'Designed for mobile-first experience with low-bandwidth support.',
    icon: DevicePhoneMobileIcon,
  },
  {
    name: 'Secure Platform',
    description: 'End-to-end encryption and secure data handling for your peace of mind.',
    icon: ShieldCheckIcon,
  },
  {
    name: '24/7 Support',
    description: 'Round-the-clock customer support to help you find your perfect home.',
    icon: ClockIcon,
  },
];

export function Features() {
  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
            Why Choose Housing SA?
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            We're revolutionizing the South African rental market with technology, trust, and local expertise
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature) => {
            const IconComponent = feature.icon;
            return (
              <div key={feature.name} className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-2xl mb-6 group-hover:bg-primary-200 transition-colors duration-200">
                  <IconComponent className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-neutral-900 mb-3">
                  {feature.name}
                </h3>
                <p className="text-neutral-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
