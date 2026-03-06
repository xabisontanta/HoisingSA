"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { ListingType, SOUTH_AFRICAN_PROVINCES } from "@housing-listings/shared";

const SearchMap = dynamic(
  () => import("@/components/search/MapWithPriceMarkers"),
  { ssr: false },
);
import { SearchFilters } from "@/components/search/SearchFilters";
import { SearchResultsList } from "@/components/search/SearchResultsList";

type ApiListing = {
  id: string;
  title: string;
  description?: string;
  listingType: ListingType;
  rentAmount: number;
  deposit?: number;
  address?: string;
  city?: string;
  province?: string;
  latitude?: number;
  longitude?: number;
  photos?: Array<{ id: string; url: string; isPrimary: boolean }>;
  features?: Array<{
    id: string;
    key: string;
    value: string;
    category?: string;
  }>;
  landlord?: {
    displayName?: string | null;
    rating?: number | null;
    totalRatings?: number;
  };
};

type ApiResponse = {
  success: boolean;
  data: ApiListing[];
  meta?: { page: number; limit: number; total: number; totalPages: number };
};

type MapBounds = {
  north: number;
  south: number;
  east: number;
  west: number;
};

type MapMovePayload = {
  center: { lat: number; lng: number };
  bounds: MapBounds;
  radiusKm: number;
  source?: "auto" | "user";
};

const DEFAULT_CENTER = { lat: -33.9249, lng: 18.4241 };
const DEFAULT_BOUNDS: MapBounds = {
  north: -33.82,
  south: -34.02,
  east: 18.56,
  west: 18.3,
};

function SearchPageInner() {
  const params = useSearchParams();
  const router = useRouter();

  const listingTypeParam =
    params.get("type") || params.get("listingType") || undefined;
  const query = params.get("q") || params.get("query") || undefined;
  const minRent = params.get("minRent") || params.get("minPrice") || undefined;
  const maxRent = params.get("maxRent") || params.get("maxPrice") || undefined;
  const location = params.get("location") || undefined;
  const province =
    params.get("province") ||
    (location &&
    SOUTH_AFRICAN_PROVINCES.includes(
      location as (typeof SOUTH_AFRICAN_PROVINCES)[number],
    )
      ? location
      : undefined);
  const city =
    params.get("city") || (location && !province ? location : undefined);
  const sortBy = params.get("sortBy") || "date_desc";
  const bedrooms = params.get("bedrooms") || "";
  const bathrooms = params.get("bathrooms") || "";
  const hasElectricity = params.get("hasElectricity") === "true";
  const hasWater = params.get("hasWater") === "true";
  const hasParking = params.get("hasParking") === "true";
  const hasCustomSort = sortBy !== "date_desc";
  const hasActiveFilters = Boolean(
    listingTypeParam ||
      query ||
      minRent ||
      maxRent ||
      city ||
      province ||
      bedrooms ||
      bathrooms ||
      hasElectricity ||
      hasWater ||
      hasParking,
  );
  const filtersKey = useMemo(
    () =>
      JSON.stringify({
        listingTypeParam,
        query,
        minRent,
        maxRent,
        city,
        province,
        bedrooms,
        bathrooms,
        hasElectricity,
        hasWater,
        hasParking,
        sortBy,
      }),
    [
      bathrooms,
      bedrooms,
      city,
      hasElectricity,
      hasParking,
      hasWater,
      listingTypeParam,
      maxRent,
      minRent,
      province,
      query,
      sortBy,
    ],
  );

  const [center, setCenter] = useState<{ lat: number; lng: number }>(
    DEFAULT_CENTER,
  );
  const [bounds, setBounds] = useState<MapBounds>(DEFAULT_BOUNDS);
  const [radiusKm, setRadiusKm] = useState<number>(10);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const [isMapConstrained, setIsMapConstrained] = useState(!hasActiveFilters);

  useEffect(() => {
    setSelectedId(null);
    setHoveredId(null);
    if (hasActiveFilters) {
      setIsMapConstrained(false);
      return;
    }

    setIsMapConstrained(true);
    if (!hasCustomSort) {
      setCenter(DEFAULT_CENTER);
      setBounds(DEFAULT_BOUNDS);
      setRadiusKm(10);
    }
  }, [filtersKey, hasActiveFilters, hasCustomSort]);

  const queryKey = useMemo(
    () => [
      "listings",
      {
        listingTypeParam,
        query,
        minRent,
        maxRent,
        city,
        province,
        sortBy,
        bedrooms,
        bathrooms,
        hasElectricity,
        hasWater,
        hasParking,
        mapBounds: isMapConstrained ? bounds : null,
        mapCenter: isMapConstrained ? center : null,
        mapRadiusKm: isMapConstrained ? radiusKm : null,
      },
    ],
    [
      listingTypeParam,
      query,
      minRent,
      maxRent,
      city,
      province,
      sortBy,
      bedrooms,
      bathrooms,
      hasElectricity,
      hasWater,
      hasParking,
      isMapConstrained,
      center,
      bounds,
      radiusKm,
    ],
  );

  const { data, isLoading, isFetching, error } = useQuery<ApiResponse>({
    queryKey,
    queryFn: async () => {
      const url = new URL("/api/v1/listings", window.location.origin);
      if (listingTypeParam)
        url.searchParams.append("listingType", listingTypeParam);
      if (query) url.searchParams.append("query", query);
      if (minRent) url.searchParams.append("minRent", minRent);
      if (maxRent) url.searchParams.append("maxRent", maxRent);
      if (city) url.searchParams.append("city", city);
      if (province) url.searchParams.append("province", province);
      if (bedrooms) url.searchParams.append("bedrooms", bedrooms);
      if (bathrooms) url.searchParams.append("bathrooms", bathrooms);
      if (hasElectricity) url.searchParams.append("hasElectricity", "true");
      if (hasWater) url.searchParams.append("hasWater", "true");
      if (hasParking) url.searchParams.append("hasParking", "true");
      if (sortBy) url.searchParams.append("sortBy", sortBy);
      url.searchParams.append("limit", "100");
      if (isMapConstrained) {
        url.searchParams.append("latitude", String(center.lat));
        url.searchParams.append("longitude", String(center.lng));
        url.searchParams.append("radius", String(radiusKm));
        url.searchParams.append("north", String(bounds.north));
        url.searchParams.append("south", String(bounds.south));
        url.searchParams.append("east", String(bounds.east));
        url.searchParams.append("west", String(bounds.west));
      }

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch listings");
      const payload = (await res.json()) as ApiResponse;
      return {
        ...payload,
        data: payload.data.map((listing) => ({
          ...listing,
          rentAmount: Number(listing.rentAmount),
          deposit:
            listing.deposit === undefined ? undefined : Number(listing.deposit),
        })),
      };
    },
    placeholderData: (previousData) => previousData,
    refetchOnWindowFocus: false,
  });

  const listings = data?.data || [];
  const selectedListing =
    listings.find((listing) => listing.id === selectedId) || null;

  useEffect(() => {
    if (selectedId && !selectedListing) setSelectedId(null);
  }, [selectedId, selectedListing]);

  const onMapMoved = (next: MapMovePayload) => {
    setCenter(next.center);
    setBounds(next.bounds);
    setRadiusKm(next.radiusKm);
    if (next.source === "user") setIsMapConstrained(true);
  };

  const onFiltersChange = (next: Record<string, string | undefined>) => {
    const url = new URL(window.location.href);
    Object.entries(next).forEach(([key, value]) => {
      if (value == null || value === "") url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    });

    const nextHasActiveFilters = Boolean(
      next.listingType ||
        next.q ||
        next.city ||
        next.province ||
        next.minRent ||
        next.maxRent ||
        next.bedrooms ||
        next.bathrooms ||
        next.hasElectricity ||
        next.hasWater ||
        next.hasParking,
    );
    const nextHasCustomSort = Boolean(next.sortBy);

    setSelectedId(null);
    setHoveredId(null);
    setIsMapConstrained(!nextHasActiveFilters);

    if (!nextHasActiveFilters && !nextHasCustomSort) {
      setCenter(DEFAULT_CENTER);
      setBounds(DEFAULT_BOUNDS);
      setRadiusKm(10);
    }

    const search = url.searchParams.toString();
    router.push(search ? `${url.pathname}?${search}` : url.pathname);
  };

  const scrollToListing = (id: string) => {
    setSelectedId(id);
    if (window.innerWidth < 1024) setMobileView("list");
    const element = document.getElementById(`listing-${id}`);
    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const focusListing = (listing: ApiListing) => {
    setSelectedId(listing.id);
    if (
      typeof listing.latitude === "number" &&
      typeof listing.longitude === "number"
    ) {
      setCenter({ lat: listing.latitude, lng: listing.longitude });
    }
    if (window.innerWidth < 1024) setMobileView("map");
  };

  const totalMatches = data?.meta?.total ?? listings.length;

  return (
    <div className="min-h-screen bg-white">
      <div className="container-custom py-4">
        <SearchFilters
          initial={{
            listingType: listingTypeParam,
            minRent: minRent || "",
            maxRent: maxRent || "",
            query: query || "",
            city: city || "",
            province: province || "",
            bedrooms,
            bathrooms,
            sortBy,
            hasElectricity,
            hasWater,
            hasParking,
          }}
          onChange={onFiltersChange}
        />
      </div>

      <div className="container-custom pb-6">
        <div className="mb-3 flex items-center justify-between gap-3 text-sm text-neutral-600">
          <div>
            Showing {listings.length} listings
            {isMapConstrained ? " in view" : ""}
            {typeof totalMatches === "number"
              ? ` (${totalMatches} matching overall)`
              : ""}
          </div>
          {isFetching && <div>Updating results...</div>}
        </div>

        <div className="lg:hidden mb-3 flex gap-2">
          <button
            className={`btn ${mobileView === "list" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setMobileView("list")}
          >
            List
          </button>
          <button
            className={`btn ${mobileView === "map" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setMobileView("map")}
          >
            Map
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div
            className={`card p-0 overflow-hidden min-h-[60vh] lg:max-h-[72vh] ${mobileView === "list" ? "block" : "hidden"} lg:block`}
          >
            <SearchResultsList
              listings={listings}
              loading={isLoading}
              error={error as Error | undefined}
              onHover={setHoveredId}
              onSelect={focusListing}
              selectedId={selectedId}
              mapConstrained={isMapConstrained}
            />
          </div>
          <div
            id="search-map-panel"
            className={`card p-0 overflow-hidden min-h-[60vh] ${mobileView === "map" ? "block" : "hidden"} lg:block`}
          >
            <SearchMap
              listings={listings}
              center={center}
              selectedListing={selectedListing}
              selectedId={selectedId}
              hoveredId={hoveredId}
              onMoveEnd={onMapMoved}
              onMarkerClick={scrollToListing}
              onMarkerHover={setHoveredId}
              fitToListingsKey={
                !isMapConstrained && hasActiveFilters ? filtersKey : undefined
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={<div className="container-custom py-8">Loading search...</div>}
    >
      <SearchPageInner />
    </Suspense>
  );
}
