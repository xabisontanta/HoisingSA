"use client";

import { Skeleton } from "@/components/common/Skeleton";
import { SearchResultCard } from "./SearchResultCard";

type Props = {
  listings: Array<{
    id: string;
    title: string;
    description?: string;
    rentAmount: number;
    city?: string;
    province?: string;
    photos?: Array<{ id: string; url: string; isPrimary: boolean }>;
    listingType?: string;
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
    latitude?: number;
    longitude?: number;
  }>;
  loading?: boolean;
  error?: Error;
  onHover?: (id: string | null) => void;
  onSelect?: (listing: any) => void;
  selectedId?: string | null;
  mapConstrained?: boolean;
};

export function SearchResultsList({
  listings,
  loading,
  error,
  onHover,
  onSelect,
  selectedId,
  mapConstrained,
}: Props) {
  if (loading) {
    return (
      <div className="p-4 space-y-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex gap-4">
            <Skeleton className="w-40 h-28" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) return <div className="p-4 text-red-600">{error.message}</div>;
  if (!listings?.length)
    return (
      <div className="p-4">
        {mapConstrained
          ? "No listings found for the current map area and filters."
          : "No listings found matching the current search filters."}
      </div>
    );

  return (
    <div className="divide-y divide-neutral-200 overflow-y-auto h-full">
      {listings.map((listing) => (
        <SearchResultCard
          key={listing.id}
          l={listing}
          highlighted={selectedId === listing.id}
          onHover={onHover}
          onClick={(item) => onSelect?.(item)}
        />
      ))}
    </div>
  );
}
