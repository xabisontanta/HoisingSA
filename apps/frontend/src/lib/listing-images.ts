type ListingPhoto = { url: string };

const DEMO_IMAGE_BY_TYPE: Record<string, string> = {
  FLAT: "/demo-listings/flat.svg",
  BACKROOM: "/demo-listings/backroom.svg",
  SHACK: "/demo-listings/shack.svg",
  HOUSE: "/demo-listings/house.svg",
  APARTMENT: "/demo-listings/apartment.svg",
  ROOM: "/demo-listings/room.svg",
};

function isRemotePlaceholder(url: string): boolean {
  return url.includes("placehold.co");
}

export function getDemoListingImage(listingType?: string): string {
  return (
    DEMO_IMAGE_BY_TYPE[(listingType || "").toUpperCase()] ||
    "/demo-listings/house.svg"
  );
}

export function getListingImageUrl(
  listingType?: string,
  photos?: ListingPhoto[],
): string {
  const primaryPhoto = photos?.[0]?.url;
  if (!primaryPhoto || isRemotePlaceholder(primaryPhoto)) {
    return getDemoListingImage(listingType);
  }

  return primaryPhoto;
}

export function getListingGalleryImages(
  listingType?: string,
  photos?: ListingPhoto[],
): string[] {
  const safePhotos =
    photos
      ?.map((photo) => photo.url)
      .filter((url) => url && !isRemotePlaceholder(url)) || [];

  return safePhotos.length ? safePhotos : [getDemoListingImage(listingType)];
}
