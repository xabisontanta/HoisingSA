import { PrismaClient } from './generated/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Resetting demo listings (generated placeholders)...');

  // Find listing IDs that have placeholder photos added by the demo seeder
  const demoPhotos = await prisma.listingPhoto.findMany({
    where: { key: { startsWith: 'placeholder/' } },
    select: { listingId: true },
  });

  const ids = Array.from(new Set(demoPhotos.map((p) => p.listingId)));
  if (!ids.length) {
    console.log('No demo listings found. Nothing to delete.');
    return;
  }

  // Delete listings in batches to stay safe for large datasets
  const chunk = 100;
  for (let i = 0; i < ids.length; i += chunk) {
    const batch = ids.slice(i, i + chunk);
    await prisma.listing.deleteMany({ where: { id: { in: batch } } });
    console.log(`Deleted ${Math.min(batch.length, chunk)} demo listings...`);
  }

  console.log(`Done. Removed ${ids.length} demo listings.`);
}

main()
  .catch((e) => {
    console.error('Error while resetting demo data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

