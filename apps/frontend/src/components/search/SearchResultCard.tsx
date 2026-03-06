"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getDemoListingImage, getListingImageUrl } from "@/lib/listing-images";

type Listing = {
  id: string;
  title: string;
  description?: string;
  rentAmount: number;
  city?: string;
  province?: string;
  listingType?: string;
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
  latitude?: number;
  longitude?: number;
};

export function SearchResultCard({
  l,
  highlighted,
  onHover,
  onClick,
}: {
  l: Listing;
  highlighted?: boolean;
  onHover?: (id: string | null) => void;
  onClick?: (listing: Listing) => void;
}) {
  const fallbackImage = getDemoListingImage(l.listingType);
  const [img, setImg] = useState(() =>
    getListingImageUrl(l.listingType, l.photos),
  );
  const bedrooms = l.features?.find(
    (feature) => feature.key === "bedrooms",
  )?.value;
  const bathrooms = l.features?.find(
    (feature) => feature.key === "bathrooms",
  )?.value;

  useEffect(() => {
    setImg(getListingImageUrl(l.listingType, l.photos));
  }, [l.id, l.listingType, l.photos]);

  return (
    <article
      id={`listing-${l.id}`}
      className={`p-4 flex gap-4 transition-colors duration-150 ${highlighted ? "bg-primary-50 ring-1 ring-primary-200" : "hover:bg-neutral-50"}`}
      onMouseEnter={() => onHover?.(l.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="relative w-40 h-28 rounded-lg overflow-hidden bg-neutral-100 flex-shrink-0">
        <Image
          src={img}
          alt={l.title}
          fill
          className="object-cover"
          sizes="160px"
          onError={() => setImg(fallbackImage)}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-neutral-900 truncate">
              {l.title}
            </h3>
            <div className="mt-1 flex items-center gap-2 text-sm text-neutral-600">
              {l.listingType && (
                <span className="badge badge-neutral">{l.listingType}</span>
              )}
              <span className="truncate">
                {l.city}
                {l.province ? `, ${l.province}` : ""}
              </span>
            </div>
          </div>
          <div className="text-primary-700 font-bold whitespace-nowrap">
            R{l.rentAmount.toLocaleString()}
          </div>
        </div>

        <div className="mt-2 flex flex-wrap gap-3 text-sm text-neutral-600">
          {bedrooms && <span>{bedrooms} bed</span>}
          {bathrooms && <span>{bathrooms} bath</span>}
          {l.landlord?.displayName && <span>{l.landlord.displayName}</span>}
        </div>

        {l.description && (
          <div className="text-sm text-neutral-600 line-clamp-2 mt-2">
            {l.description}
          </div>
        )}

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            className="btn-outline"
            onClick={() => onClick?.(l)}
          >
            Preview
          </button>
          <Link href={`/listings/${l.id}`} className="btn-primary">
            View
          </Link>
        </div>
      </div>
    </article>
  );
}
