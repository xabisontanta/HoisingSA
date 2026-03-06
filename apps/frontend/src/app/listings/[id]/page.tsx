"use client";

import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getDemoListingImage,
  getListingGalleryImages,
} from "@/lib/listing-images";

const DetailMap = dynamic(() => import("@/components/listings/ListingMap"), {
  ssr: false,
});

export default function ListingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error } = useQuery({
    queryKey: ["listing", id],
    queryFn: async () => {
      const res = await fetch(`/api/v1/listings/${id}`);
      if (!res.ok) throw new Error("Failed to load listing");
      return res.json();
    },
  });

  const listing = data?.data;
  const galleryImages = getListingGalleryImages(
    listing?.listingType,
    listing?.photos || [],
  );
  const fallbackImage = getDemoListingImage(listing?.listingType);
  const [primary, setPrimary] = useState(galleryImages[0] || fallbackImage);

  useEffect(() => {
    setPrimary(galleryImages[0] || fallbackImage);
  }, [fallbackImage, galleryImages]);

  if (isLoading) {
    return <div className="container-custom py-12">Loading listing...</div>;
  }

  if (error) {
    return (
      <div className="container-custom py-12 text-red-600">
        {String((error as Error).message)}
      </div>
    );
  }

  if (!listing) {
    return <div className="container-custom py-12">Listing not found.</div>;
  }

  const thumbs = galleryImages.slice(0, 5);

  return (
    <div className="container-custom py-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card overflow-hidden">
            <div className="relative h-72 sm:h-96">
              <Image
                src={primary}
                alt={listing.title}
                fill
                className="object-cover"
                onError={() => setPrimary(fallbackImage)}
              />
            </div>
            {thumbs.length > 1 && (
              <div className="grid grid-cols-5 gap-1 border-t bg-white p-2">
                {thumbs.map((thumb, index) => (
                  <div key={thumb} className="relative h-20">
                    <button
                      type="button"
                      className="relative h-full w-full"
                      onClick={() => setPrimary(thumb)}
                    >
                      <Image
                        src={thumb}
                        alt={`Photo ${index + 1}`}
                        fill
                        className="rounded object-cover"
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-6">
            <h1 className="mb-1 text-2xl font-bold">{listing.title}</h1>
            <div className="mb-3 text-neutral-600">
              {listing.address || listing.city || ""}
              {listing.province ? `, ${listing.province}` : ""}
            </div>
            <div className="flex items-center gap-4">
              <div className="text-2xl font-bold text-primary-700">
                R{Number(listing.rentAmount).toLocaleString()}
              </div>
              <div className="badge badge-neutral">{listing.listingType}</div>
              {listing.status && (
                <div className="badge badge-primary">{listing.status}</div>
              )}
            </div>
            {listing.description && (
              <p className="mt-4 leading-relaxed text-neutral-700">
                {listing.description}
              </p>
            )}
          </div>

          {listing.features?.length ? (
            <div className="card p-6">
              <h2 className="mb-3 text-lg font-semibold">Features</h2>
              <div className="flex flex-wrap gap-2">
                {listing.features.map((feature: any) => (
                  <span key={feature.id} className="badge badge-neutral">
                    {feature.key}: {feature.value}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {typeof listing.latitude === "number" &&
            typeof listing.longitude === "number" && (
              <div className="card overflow-hidden p-0">
                <DetailMap
                  lat={listing.latitude}
                  lng={listing.longitude}
                  title={listing.title}
                />
              </div>
            )}
        </div>

        <aside className="space-y-6">
          <div className="card p-6">
            <h3 className="mb-4 text-lg font-semibold">Contact Landlord</h3>
            <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
              <input className="input" placeholder="Your name" />
              <input className="input" placeholder="Your email" type="email" />
              <input className="input" placeholder="Your phone" type="tel" />
              <textarea className="input" rows={4} placeholder="Message" />
              <button className="btn-primary w-full">Send Message</button>
            </form>
          </div>

          <div className="card p-6">
            <h3 className="mb-2 text-lg font-semibold">Landlord</h3>
            <div className="text-neutral-700">
              {listing.landlord?.displayName || "Verified Landlord"}
            </div>
            <div className="text-sm text-neutral-500">
              Rating: {listing.landlord?.rating ?? "-"} (
              {listing.landlord?.totalRatings ?? 0})
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
