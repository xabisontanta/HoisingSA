import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";
import {
  CreateListingData,
  UpdateListingData,
  SearchParams,
  ListingType as SharedListingType,
} from "@housing-listings/shared";
import {
  Listing,
  ListingPhoto,
  ListingFeature,
} from "@housing-listings/database/generated/client";

type ListingWithDetails = Listing & {
  photos?: ListingPhoto[];
  features?: ListingFeature[];
  landlord?: {
    id: string;
    displayName: string | null;
    rating: number | null;
    totalRatings: number;
  };
};

const QUERY_LISTING_TYPE_MATCHERS: Record<SharedListingType, string[]> = {
  FLAT: ["flat", "apartment", "studio"],
  BACKROOM: ["backroom", "back room", "outside room"],
  SHACK: ["shack", "informal", "starter home"],
  HOUSE: ["house", "home", "family house"],
  APARTMENT: ["apartment", "flat", "unit"],
  ROOM: ["room", "single room", "shared room"],
};

function getListingTypesFromQuery(query: string): SharedListingType[] {
  const normalized = query.trim().toLowerCase();
  const compact = normalized.replace(/[\s_-]+/g, "");

  return (
    Object.entries(QUERY_LISTING_TYPE_MATCHERS) as [
      SharedListingType,
      string[],
    ][]
  )
    .filter(([, terms]) =>
      terms.some((term) => {
        const normalizedTerm = term.toLowerCase();
        const compactTerm = normalizedTerm.replace(/[\s_-]+/g, "");
        return (
          normalized.includes(normalizedTerm) ||
          compact.includes(compactTerm) ||
          compactTerm.includes(compact)
        );
      }),
    )
    .map(([listingType]) => listingType);
}

@Injectable()
export class ListingsService {
  constructor(private prisma: PrismaService) {}

  async create(
    landlordId: string,
    createData: CreateListingData,
  ): Promise<ListingWithDetails> {
    const { features, ...listingData } = createData;

    const listing = await this.prisma.listing.create({
      data: {
        ...listingData,
        landlordId,
        status: "DRAFT",
        features: features
          ? {
              create: features,
            }
          : undefined,
      },
      include: {
        photos: true,
        features: true,
        landlord: {
          select: {
            id: true,
            displayName: true,
            rating: true,
            totalRatings: true,
          },
        },
      },
    });

    return listing;
  }

  async findAll(searchParams: SearchParams): Promise<{
    listings: ListingWithDetails[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const {
      page = 1,
      limit = 20,
      query,
      listingType,
      minRent,
      maxRent,
      city,
      province,
      sortBy = "date_desc",
      latitude,
      longitude,
      radius,
      north,
      south,
      east,
      west,
      hasElectricity,
      hasWater,
      hasParking,
      bedrooms,
      bathrooms,
    } = searchParams;

    const skip = (page - 1) * limit;

    // Build where clause
    const whereBase: any = {
      status: "PUBLISHED",
      isActive: true,
    };

    if (query?.trim()) {
      const normalizedQuery = query.trim();
      const queryListingTypes = getListingTypesFromQuery(normalizedQuery);

      (whereBase as any).OR = [
        { title: { contains: normalizedQuery, mode: "insensitive" } },
        { description: { contains: normalizedQuery, mode: "insensitive" } },
        { address: { contains: normalizedQuery, mode: "insensitive" } },
        { city: { contains: normalizedQuery, mode: "insensitive" } },
        { province: { contains: normalizedQuery, mode: "insensitive" } },
        {
          features: {
            some: {
              key: "area",
              value: { contains: normalizedQuery, mode: "insensitive" },
            },
          },
        },
        {
          landlord: {
            is: {
              displayName: {
                contains: normalizedQuery,
                mode: "insensitive",
              },
            },
          },
        },
        ...(queryListingTypes.length
          ? [{ listingType: { in: queryListingTypes } }]
          : []),
      ];
    }

    if (listingType && listingType.length > 0) {
      (whereBase as any).listingType = { in: listingType };
    }

    if (minRent !== undefined || maxRent !== undefined) {
      (whereBase as any).rentAmount = {};
      if (minRent !== undefined) (whereBase as any).rentAmount.gte = minRent;
      if (maxRent !== undefined) (whereBase as any).rentAmount.lte = maxRent;
    }

    if (city) {
      (whereBase as any).city = { contains: city, mode: "insensitive" };
    }

    if (province) {
      (whereBase as any).province = province;
    }

    const hasBounds =
      typeof north === "number" &&
      typeof south === "number" &&
      typeof east === "number" &&
      typeof west === "number";
    const hasGeo =
      typeof latitude === "number" &&
      typeof longitude === "number" &&
      typeof radius === "number" &&
      radius > 0;

    if (hasBounds) {
      (whereBase as any).latitude = { gte: south, lte: north };
      (whereBase as any).longitude = { gte: west, lte: east };
    } else if (hasGeo) {
      const latitudeDelta = radius! / 111;
      const longitudeDelta =
        radius! / (111 * Math.max(Math.cos((latitude! * Math.PI) / 180), 0.2));
      (whereBase as any).latitude = {
        gte: latitude! - latitudeDelta,
        lte: latitude! + latitudeDelta,
      };
      (whereBase as any).longitude = {
        gte: longitude! - longitudeDelta,
        lte: longitude! + longitudeDelta,
      };
    }

    // Amenity filters via features presence
    const featuresAND: any[] = [];
    if (hasElectricity)
      featuresAND.push({ features: { some: { key: "electricity" } } });
    if (hasWater) featuresAND.push({ features: { some: { key: "water" } } });
    if (hasParking)
      featuresAND.push({ features: { some: { key: "parking" } } });
    if (featuresAND.length) {
      (whereBase as any).AND = ((whereBase as any).AND || []).concat(
        featuresAND,
      );
    }

    // Build order by clause
    let orderBy: any = {};
    switch (sortBy) {
      case "rent_asc":
        orderBy = { rentAmount: "asc" };
        break;
      case "rent_desc":
        orderBy = { rentAmount: "desc" };
        break;
      case "date_asc":
        orderBy = { createdAt: "asc" };
        break;
      case "date_desc":
      default:
        orderBy = { createdAt: "desc" };
        break;
    }

    let listings: any[] = [];
    let total = 0;

    if (sortBy === "distance" && hasGeo) {
      // Use PostGIS functions without schema changes via geography casts
      const radiusMeters = radius! * 1000;
      const rows = await this.prisma.$queryRaw<
        { id: string; distance_km: number }[]
      >`
        SELECT l.id,
               ST_Distance(
                 ST_SetSRID(ST_MakePoint(l.lng, l.lat), 4326)::geography,
                 ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography
               ) / 1000 AS distance_km
        FROM listings l
        WHERE l.status = 'PUBLISHED'
          AND l.is_active = true
          AND l.lat IS NOT NULL AND l.lng IS NOT NULL
          AND ST_DWithin(
            ST_SetSRID(ST_MakePoint(l.lng, l.lat), 4326)::geography,
            ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
            ${radiusMeters}
          )
        ORDER BY distance_km ASC
        OFFSET ${skip} LIMIT ${limit};
      `;

      const idSet = rows.map((r) => r.id);
      const distanceMap = new Map(
        rows.map((r) => [r.id, r.distance_km] as const),
      );

      // Fetch details with remaining filters
      const details = await this.prisma.listing.findMany({
        where: {
          ...whereBase,
          id: { in: idSet.length ? idSet : [""] },
        },
        include: {
          photos: { where: { isPrimary: true }, take: 1 },
          features: true,
          landlord: {
            select: {
              id: true,
              displayName: true,
              rating: true,
              totalRatings: true,
            },
          },
        },
      });

      listings = details.sort(
        (a: any, b: any) => distanceMap.get(a.id)! - distanceMap.get(b.id)!,
      );
      total = await this.prisma.listing.count({
        where: {
          ...whereBase,
          latitude: { not: null },
          longitude: { not: null },
        },
      });
    } else {
      // Non-geo or default order
      const [ls, cnt] = await Promise.all([
        this.prisma.listing.findMany({
          where: whereBase,
          skip,
          take: limit,
          orderBy,
          include: {
            photos: { where: { isPrimary: true }, take: 1 },
            features: true,
            landlord: {
              select: {
                id: true,
                displayName: true,
                rating: true,
                totalRatings: true,
              },
            },
          },
        }),
        this.prisma.listing.count({ where: whereBase }),
      ]);
      listings = ls;
      total = cnt;
    }

    // Post-filter by min bedrooms/bathrooms if requested (values stored as strings)
    const filterByCounts = (ls: any[]) => {
      return ls.filter((l) => {
        const counts: Record<string, number> = {};
        for (const f of l.features || []) {
          if (f.key === "bedrooms" || f.key === "bathrooms") {
            const n = parseFloat(String(f.value));
            if (!Number.isNaN(n))
              counts[f.key] = Math.max(counts[f.key] || 0, n);
          }
        }
        if (
          typeof bedrooms === "number" &&
          (counts["bedrooms"] || 0) < bedrooms
        )
          return false;
        if (
          typeof bathrooms === "number" &&
          (counts["bathrooms"] || 0) < bathrooms
        )
          return false;
        return true;
      });
    };

    let finalListings = filterByCounts(listings);

    // Sort by distance if requested and coordinates present
    if (
      sortBy === "distance" &&
      typeof latitude === "number" &&
      typeof longitude === "number"
    ) {
      const toRad = (d: number) => (d * Math.PI) / 180;
      const dist = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371; // km
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos(toRad(lat1)) *
            Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) ** 2;
        return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      };
      finalListings = finalListings.sort((a, b) => {
        const da =
          a.latitude && a.longitude
            ? dist(latitude!, longitude!, a.latitude, a.longitude)
            : Number.MAX_VALUE;
        const db =
          b.latitude && b.longitude
            ? dist(latitude!, longitude!, b.latitude, b.longitude)
            : Number.MAX_VALUE;
        return da - db;
      });
    }

    return {
      listings: finalListings,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<ListingWithDetails> {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
      include: {
        photos: {
          orderBy: { order: "asc" },
        },
        features: true,
        landlord: {
          select: {
            id: true,
            displayName: true,
            rating: true,
            totalRatings: true,
          },
        },
      },
    });

    if (!listing) {
      throw new NotFoundException("Listing not found");
    }

    // Increment view count
    await this.prisma.listing.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return listing;
  }

  async findByLandlord(landlordId: string): Promise<ListingWithDetails[]> {
    return this.prisma.listing.findMany({
      where: { landlordId },
      include: {
        photos: {
          where: { isPrimary: true },
          take: 1,
        },
        features: true,
        landlord: {
          select: {
            id: true,
            displayName: true,
            rating: true,
            totalRatings: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async update(
    id: string,
    landlordId: string,
    updateData: UpdateListingData,
  ): Promise<ListingWithDetails> {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException("Listing not found");
    }

    if (listing.landlordId !== landlordId) {
      throw new ForbiddenException("You can only update your own listings");
    }

    const { features, ...listingData } = updateData;

    const updatedListing = await this.prisma.listing.update({
      where: { id },
      data: {
        ...listingData,
        updatedAt: new Date(),
      },
      include: {
        photos: true,
        features: true,
        landlord: {
          select: {
            id: true,
            displayName: true,
            rating: true,
            totalRatings: true,
          },
        },
      },
    });

    // Update features if provided
    if (features) {
      // Delete existing features
      await this.prisma.listingFeature.deleteMany({
        where: { listingId: id },
      });

      // Create new features
      if (features.length > 0) {
        await this.prisma.listingFeature.createMany({
          data: features.map((feature) => ({
            ...feature,
            listingId: id,
          })),
        });
      }
    }

    return updatedListing;
  }

  async publish(id: string, landlordId: string): Promise<ListingWithDetails> {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException("Listing not found");
    }

    if (listing.landlordId !== landlordId) {
      throw new ForbiddenException("You can only publish your own listings");
    }

    return this.prisma.listing.update({
      where: { id },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
      include: {
        photos: true,
        features: true,
        landlord: {
          select: {
            id: true,
            displayName: true,
            rating: true,
            totalRatings: true,
          },
        },
      },
    });
  }

  async remove(id: string, landlordId: string): Promise<void> {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException("Listing not found");
    }

    if (listing.landlordId !== landlordId) {
      throw new ForbiddenException("You can only delete your own listings");
    }

    await this.prisma.listing.update({
      where: { id },
      data: {
        status: "REMOVED",
        isActive: false,
      },
    });
  }
}
