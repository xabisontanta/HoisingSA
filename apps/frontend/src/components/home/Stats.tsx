const stats = [
  { name: 'Active Listings', value: '1,200+' },
  { name: 'Verified Landlords', value: '500+' },
  { name: 'Happy Tenants', value: '2,800+' },
  { name: 'Cities Covered', value: '25+' },
];

export function Stats() {
  return (
    <section className="section-padding bg-primary-600">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Trusted by Thousands
          </h2>
          <p className="text-lg text-primary-100 max-w-2xl mx-auto">
            Join the growing community of landlords and tenants who trust Housing SA
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <div key={stat.name} className="text-center">
              <div className="text-4xl sm:text-5xl font-bold text-white mb-2">
                {stat.value}
              </div>
              <div className="text-primary-100">
                {stat.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
