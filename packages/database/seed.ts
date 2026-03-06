import { PrismaClient } from './generated/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPasswordHash = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@housinglistings.co.za' },
    update: {},
    create: {
      email: 'admin@housinglistings.co.za',
      passwordHash: adminPasswordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
      isVerified: true,
    },
  });

  console.log('✅ Created admin user:', admin.email);

  // Create sample landlords
  const landlord1PasswordHash = await bcrypt.hash('landlord123', 12);
  const landlord1User = await prisma.user.upsert({
    where: { email: 'john.doe@example.com' },
    update: {},
    create: {
      email: 'john.doe@example.com',
      passwordHash: landlord1PasswordHash,
      role: 'LANDLORD',
      isActive: true,
      isVerified: true,
    },
  });

  const landlord1 = await prisma.landlord.upsert({
    where: { userId: landlord1User.id },
    update: {},
    create: {
      userId: landlord1User.id,
      displayName: 'John Doe Properties',
      firstName: 'John',
      lastName: 'Doe',
      phone: '+27123456789',
      address: '123 Main Street',
      city: 'Cape Town',
      province: 'Western Cape',
      postalCode: '8001',
      isVerified: true,
      rating: 4.5,
      totalRatings: 12,
    },
  });

  console.log('✅ Created landlord 1:', landlord1.displayName);

  // Create second landlord
  const landlord2PasswordHash = await bcrypt.hash('landlord456', 12);
  const landlord2User = await prisma.user.upsert({
    where: { email: 'sarah.smith@example.com' },
    update: {},
    create: {
      email: 'sarah.smith@example.com',
      passwordHash: landlord2PasswordHash,
      role: 'LANDLORD',
      isActive: true,
      isVerified: true,
    },
  });

  const landlord2 = await prisma.landlord.upsert({
    where: { userId: landlord2User.id },
    update: {},
    create: {
      userId: landlord2User.id,
      displayName: 'Sarah Smith Rentals',
      firstName: 'Sarah',
      lastName: 'Smith',
      phone: '+27987654321',
      address: '456 Oak Avenue',
      city: 'Johannesburg',
      province: 'Gauteng',
      postalCode: '2001',
      isVerified: true,
      rating: 4.2,
      totalRatings: 8,
    },
  });

  console.log('✅ Created landlord 2:', landlord2.displayName);

  // Create sample subscriptions
  const subscription1 = await prisma.subscription.create({
    data: {
      landlordId: landlord1.id,
      plan: 'STANDARD',
      status: 'ACTIVE',
      paymentProvider: 'PAYFAST',
      amount: 299.99,
      currency: 'ZAR',
      billingCycle: 'QUARTERLY',
      startDate: new Date(),
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
      maxListings: 10,
      featuredListings: 2,
    },
  });

  const subscription2 = await prisma.subscription.create({
    data: {
      landlordId: landlord2.id,
      plan: 'BASIC',
      status: 'ACTIVE',
      paymentProvider: 'PAYSTACK',
      amount: 99.99,
      currency: 'ZAR',
      billingCycle: 'MONTHLY',
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      maxListings: 3,
      featuredListings: 0,
    },
  });

  console.log('✅ Created subscriptions');

  // Create sample listings
  const listing1 = await prisma.listing.create({
    data: {
      landlordId: landlord1.id,
      title: 'Modern 2-Bedroom Flat in Cape Town CBD',
      description: 'Beautiful modern flat with stunning city views. Close to public transport and amenities.',
      listingType: 'FLAT',
      rentAmount: 8500.00,
      currency: 'ZAR',
      deposit: 8500.00,
      address: '789 Long Street, Cape Town CBD',
      city: 'Cape Town',
      province: 'Western Cape',
      postalCode: '8001',
      latitude: -33.9249,
      longitude: 18.4241,
      status: 'PUBLISHED',
      availableFrom: new Date(),
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
  });

  const listing2 = await prisma.listing.create({
    data: {
      landlordId: landlord1.id,
      title: 'Cozy Backroom in Observatory',
      description: 'Private backroom with own entrance. Perfect for students or young professionals.',
      listingType: 'BACKROOM',
      rentAmount: 3500.00,
      currency: 'ZAR',
      deposit: 3500.00,
      address: '45 Station Road, Observatory',
      city: 'Cape Town',
      province: 'Western Cape',
      postalCode: '7925',
      latitude: -33.9352,
      longitude: 18.4734,
      status: 'PUBLISHED',
      availableFrom: new Date(),
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
  });

  const listing3 = await prisma.listing.create({
    data: {
      landlordId: landlord2.id,
      title: 'Quality Shack in Khayelitsha',
      description: 'Well-built informal dwelling with electricity and water access. Safe and secure area.',
      listingType: 'SHACK',
      rentAmount: 1200.00,
      currency: 'ZAR',
      deposit: 600.00,
      address: 'Site C, Khayelitsha',
      city: 'Cape Town',
      province: 'Western Cape',
      postalCode: '7784',
      latitude: -34.0351,
      longitude: 18.6920,
      status: 'PUBLISHED',
      availableFrom: new Date(),
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  console.log('✅ Created sample listings');

  // Add features to listings
  const listing1Features = [
    { listingId: listing1.id, key: 'bedrooms', value: '2', category: 'basic' },
    { listingId: listing1.id, key: 'bathrooms', value: '1', category: 'basic' },
    { listingId: listing1.id, key: 'electricity', value: 'municipal', category: 'utilities' },
    { listingId: listing1.id, key: 'water', value: 'municipal', category: 'utilities' },
    { listingId: listing1.id, key: 'parking', value: 'yes', category: 'amenities' },
    { listingId: listing1.id, key: 'security', value: 'yes', category: 'amenities' },
  ];

  const listing2Features = [
    { listingId: listing2.id, key: 'bedrooms', value: '1', category: 'basic' },
    { listingId: listing2.id, key: 'bathrooms', value: 'shared', category: 'basic' },
    { listingId: listing2.id, key: 'electricity', value: 'prepaid', category: 'utilities' },
    { listingId: listing2.id, key: 'water', value: 'municipal', category: 'utilities' },
    { listingId: listing2.id, key: 'wifi', value: 'yes', category: 'amenities' },
  ];

  const listing3Features = [
    { listingId: listing3.id, key: 'bedrooms', value: '1', category: 'basic' },
    { listingId: listing3.id, key: 'bathrooms', value: 'communal', category: 'basic' },
    { listingId: listing3.id, key: 'electricity', value: 'yes', category: 'utilities' },
    { listingId: listing3.id, key: 'water', value: 'communal_tap', category: 'utilities' },
    { listingId: listing3.id, key: 'material', value: 'corrugated_iron', category: 'basic' },
    { listingId: listing3.id, key: 'flooring', value: 'concrete', category: 'basic' },
  ];

  await prisma.listingFeature.createMany({
    data: [...listing1Features, ...listing2Features, ...listing3Features],
  });

  console.log('✅ Added listing features');

  // Create sample ML inspections for the shack
  await prisma.mlInspection.create({
    data: {
      listingId: listing3.id,
      version: '1.0',
      score: 0.75,
      label: 'GOOD',
      confidence: 0.85,
      flags: ['good_structural_integrity', 'adequate_ventilation'],
      suggestions: ['consider_adding_windows', 'improve_drainage_around_structure'],
      status: 'COMPLETED',
      analyzedAt: new Date(),
      metadata: {
        imageCount: 4,
        averageImageQuality: 0.8,
        structuralElements: ['walls', 'roof', 'door'],
        safetyFeatures: ['electricity_connection', 'proper_foundation'],
      },
    },
  });

  console.log('✅ Created ML inspection');

  // Create sample payments
  await prisma.payment.create({
    data: {
      landlordId: landlord1.id,
      subscriptionId: subscription1.id,
      amount: 299.99,
      currency: 'ZAR',
      paymentProvider: 'PAYFAST',
      providerId: 'pf_payment_123456',
      status: 'COMPLETED',
      paymentMethod: 'card',
      description: 'Standard Plan - Quarterly Subscription',
      paidAt: new Date(),
    },
  });

  await prisma.payment.create({
    data: {
      landlordId: landlord2.id,
      subscriptionId: subscription2.id,
      amount: 99.99,
      currency: 'ZAR',
      paymentProvider: 'PAYSTACK',
      providerId: 'ps_payment_789012',
      status: 'COMPLETED',
      paymentMethod: 'bank_transfer',
      description: 'Basic Plan - Monthly Subscription',
      paidAt: new Date(),
    },
  });

  console.log('✅ Created sample payments');

  // Create sample reviews
  await prisma.review.create({
    data: {
      listingId: listing1.id,
      landlordId: landlord1.id,
      reviewerName: 'Mike Johnson',
      reviewerEmail: 'mike.johnson@example.com',
      rating: 5,
      title: 'Excellent flat and responsive landlord',
      comment: 'The flat is exactly as described and John was very helpful throughout the process.',
      isVerified: true,
      status: 'APPROVED',
    },
  });

  await prisma.review.create({
    data: {
      listingId: listing2.id,
      landlordId: landlord1.id,
      reviewerName: 'Lisa Chen',
      reviewerEmail: 'lisa.chen@example.com',
      rating: 4,
      title: 'Good value for money',
      comment: 'Nice backroom in a good location. Would recommend to other students.',
      isVerified: true,
      status: 'APPROVED',
    },
  });

  console.log('✅ Created sample reviews');

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
