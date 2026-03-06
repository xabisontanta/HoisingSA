import { PrismaClient } from "./generated/client";

const prisma = new PrismaClient();

async function main() {
  console.log(
    "Seeding proof-of-concept listings across multiple cities and areas...",
  );

  const landlords = await prisma.landlord.findMany({ take: 2 });
  if (landlords.length === 0)
    throw new Error("No landlords found. Run the base seed first.");

  const cityAreas = [
    {
      city: "Cape Town",
      province: "Western Cape",
      areas: [
        { name: "Sea Point", lat: -33.9175, lng: 18.3858 },
        { name: "Woodstock", lat: -33.9279, lng: 18.4451 },
        { name: "Khayelitsha", lat: -34.0398, lng: 18.6778 },
      ],
    },
    {
      city: "Johannesburg",
      province: "Gauteng",
      areas: [
        { name: "Braamfontein", lat: -26.1927, lng: 28.0366 },
        { name: "Rosebank", lat: -26.1457, lng: 28.0412 },
        { name: "Soweto", lat: -26.2485, lng: 27.854 },
      ],
    },
    {
      city: "Pretoria",
      province: "Gauteng",
      areas: [
        { name: "Hatfield", lat: -25.7485, lng: 28.2318 },
        { name: "Arcadia", lat: -25.7446, lng: 28.2162 },
        { name: "Mamelodi", lat: -25.703, lng: 28.3609 },
      ],
    },
    {
      city: "Durban",
      province: "KwaZulu-Natal",
      areas: [
        { name: "Morningside", lat: -29.8267, lng: 31.0176 },
        { name: "Umbilo", lat: -29.8827, lng: 30.9894 },
        { name: "Umlazi", lat: -29.9651, lng: 30.8752 },
      ],
    },
    {
      city: "Port Elizabeth",
      province: "Eastern Cape",
      areas: [
        { name: "Summerstrand", lat: -33.9851, lng: 25.6638 },
        { name: "Central", lat: -33.9605, lng: 25.6173 },
        { name: "New Brighton", lat: -33.9088, lng: 25.5764 },
      ],
    },
    {
      city: "Bloemfontein",
      province: "Free State",
      areas: [
        { name: "Westdene", lat: -29.1105, lng: 26.2004 },
        { name: "Universitas", lat: -29.1102, lng: 26.1591 },
        { name: "Mangaung", lat: -29.1011, lng: 26.2295 },
      ],
    },
  ] as const;

  const listingBlueprints = [
    {
      listingType: "FLAT",
      titlePrefix: "Compact City Flat",
      rentBase: 6200,
      depositRatio: 1,
      bedrooms: 1,
      bathrooms: 1,
      features: ["electricity", "water", "parking", "security"],
      summary:
        "Easy-to-maintain flat with strong transport links and walkable access to shops.",
    },
    {
      listingType: "BACKROOM",
      titlePrefix: "Private Backroom Suite",
      rentBase: 2800,
      depositRatio: 0.8,
      bedrooms: 1,
      bathrooms: 1,
      features: ["electricity", "water", "wifi"],
      summary:
        "Budget-friendly backroom with a private entrance and reliable utilities.",
    },
    {
      listingType: "SHACK",
      titlePrefix: "Serviced Starter Home",
      rentBase: 1500,
      depositRatio: 0.6,
      bedrooms: 1,
      bathrooms: 1,
      features: ["electricity", "water", "security"],
      summary:
        "Improved informal home with basic services and practical access to transport.",
    },
    {
      listingType: "HOUSE",
      titlePrefix: "Family Rental House",
      rentBase: 11800,
      depositRatio: 1.1,
      bedrooms: 3,
      bathrooms: 2,
      features: ["electricity", "water", "parking", "security"],
      summary:
        "Spacious house with enough room for families who need storage and secure parking.",
    },
    {
      listingType: "APARTMENT",
      titlePrefix: "Modern Apartment",
      rentBase: 9300,
      depositRatio: 1,
      bedrooms: 2,
      bathrooms: 1,
      features: ["electricity", "water", "parking", "wifi"],
      summary:
        "Apartment-style living with a clean finish, shared security, and easy commuting.",
    },
    {
      listingType: "ROOM",
      titlePrefix: "Furnished Rental Room",
      rentBase: 3600,
      depositRatio: 0.7,
      bedrooms: 1,
      bathrooms: 1,
      features: ["electricity", "water", "wifi"],
      summary:
        "Single-room option suitable for students or professionals who want a central base.",
    },
  ] as const;

  const utilityValues = {
    electricity: ["prepaid", "municipal", "yes"],
    water: ["municipal", "included", "communal_tap"],
    parking: ["street", "carport", "garage", "yes"],
    security: ["gated", "alarm", "community-watch"],
    wifi: ["fiber-ready", "shared", "included"],
  } as const;

  const createdIds: {
    id: string;
    bedrooms: number;
    bathrooms: number;
    listingType: string;
    areaName: string;
  }[] = [];

  let listingIndex = 0;
  for (const city of cityAreas) {
    for (const area of city.areas) {
      for (const blueprint of listingBlueprints) {
        const landlord = landlords[listingIndex % landlords.length];
        const priceLift = (listingIndex % 6) * 450 + area.name.length * 15;
        const rent = blueprint.rentBase + priceLift;
        const deposit = Math.round(rent * blueprint.depositRatio);
        const bedrooms =
          blueprint.bedrooms +
          (blueprint.listingType === "HOUSE" && listingIndex % 3 === 0 ? 1 : 0);
        const bathrooms =
          blueprint.bathrooms +
          (blueprint.listingType === "APARTMENT" && listingIndex % 4 === 0
            ? 1
            : 0);
        const latitude = Number(
          (area.lat + ((listingIndex % 5) - 2) * 0.0032).toFixed(6),
        );
        const longitude = Number(
          (area.lng + ((listingIndex % 4) - 1.5) * 0.0035).toFixed(6),
        );
        const title = `${blueprint.titlePrefix} in ${area.name}`;
        const description = `${blueprint.summary} Located in ${area.name}, ${city.city}, this proof-of-concept listing includes realistic pricing, mapped coordinates, and enough detail for list, map, and detail views.`;
        const slug =
          `${city.city}-${area.name}-${blueprint.listingType}-${listingIndex}`
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");

        const typeAsset = `/demo-listings/${blueprint.listingType.toLowerCase()}.svg`;
        const listing = await prisma.listing.create({
          data: {
            landlordId: landlord.id,
            title,
            description,
            listingType: blueprint.listingType as any,
            rentAmount: rent,
            currency: "ZAR",
            deposit,
            address: `${120 + listingIndex} ${area.name} Main Road`,
            city: city.city,
            province: city.province,
            postalCode: `${8000 + listingIndex}`.slice(-4),
            latitude,
            longitude,
            status: "PUBLISHED",
            isFeatured: listingIndex % 9 === 0,
            availableFrom: new Date(
              Date.now() + (listingIndex % 21) * 86400000,
            ),
            publishedAt: new Date(),
            expiresAt: new Date(Date.now() + 180 * 86400000),
            photos: {
              create: [
                {
                  url: typeAsset,
                  key: `placeholder/${slug}-primary.png`,
                  filename: `${slug}-primary.png`,
                  mimeType: "image/svg+xml",
                  size: 54321,
                  width: 1200,
                  height: 800,
                  isPrimary: true,
                  order: 0,
                },
              ],
            },
          },
        });

        createdIds.push({
          id: listing.id,
          bedrooms,
          bathrooms,
          listingType: blueprint.listingType,
          areaName: area.name,
        });
        listingIndex += 1;
      }
    }
  }

  const featureBatch = createdIds.flatMap((item, idx) => {
    const blueprint = listingBlueprints.find(
      (entry) => entry.listingType === item.listingType,
    )!;
    const listingFeatures = [
      {
        listingId: item.id,
        key: "bedrooms",
        value: String(item.bedrooms),
        category: "basic",
      },
      {
        listingId: item.id,
        key: "bathrooms",
        value: String(item.bathrooms),
        category: "basic",
      },
      {
        listingId: item.id,
        key: "area",
        value: item.areaName,
        category: "basic",
      },
    ];

    for (const key of blueprint.features) {
      const values = utilityValues[key as keyof typeof utilityValues];
      listingFeatures.push({
        listingId: item.id,
        key,
        value: values[idx % values.length],
        category:
          key === "parking" || key === "security" || key === "wifi"
            ? "amenities"
            : "utilities",
      });
    }

    if (blueprint.listingType === "HOUSE") {
      listingFeatures.push({
        listingId: item.id,
        key: "garden",
        value: idx % 2 === 0 ? "yes" : "small",
        category: "amenities",
      });
    }
    if (blueprint.listingType === "SHACK") {
      listingFeatures.push({
        listingId: item.id,
        key: "material",
        value: idx % 2 === 0 ? "corrugated_iron" : "timber_frame",
        category: "basic",
      });
    }
    if (blueprint.listingType === "ROOM") {
      listingFeatures.push({
        listingId: item.id,
        key: "furnished",
        value: idx % 2 === 0 ? "yes" : "optional",
        category: "amenities",
      });
    }

    return listingFeatures;
  });

  await prisma.listingFeature.createMany({ data: featureBatch });

  console.log(`Generated proof-of-concept listings: ${createdIds.length}`);
}

main()
  .catch((e) => {
    console.error("Error during demo seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
