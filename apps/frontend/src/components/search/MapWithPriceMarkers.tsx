"use client";

import Link from "next/link";
import { type MutableRefObject, useEffect, useRef } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Listing = {
  id: string;
  title: string;
  description?: string;
  listingType?: string;
  rentAmount: number;
  city?: string;
  province?: string;
  latitude?: number;
  longitude?: number;
  features?: Array<{
    id: string;
    key: string;
    value: string;
    category?: string;
  }>;
};

type Props = {
  listings: Listing[];
  center: { lat: number; lng: number };
  selectedListing?: Listing | null;
  selectedId?: string | null;
  onMoveEnd?: (viewport: {
    center: { lat: number; lng: number };
    bounds: { north: number; south: number; east: number; west: number };
    radiusKm: number;
    source?: "auto" | "user";
  }) => void;
  onMarkerClick?: (id: string) => void;
  onMarkerHover?: (id: string | null) => void;
  hoveredId?: string | null;
  fitToListingsKey?: string;
};

function computeRadiusKm(bounds: L.LatLngBounds): number {
  const center = bounds.getCenter();
  const northEast = bounds.getNorthEast();
  const radius = 6371;
  const dLat = ((northEast.lat - center.lat) * Math.PI) / 180;
  const dLon = ((northEast.lng - center.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((center.lat * Math.PI) / 180) *
      Math.cos((northEast.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const angularDistance = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return radius * angularDistance;
}

function SyncCenter({
  center,
  programmaticMovesRef,
}: {
  center: Props["center"];
  programmaticMovesRef: MutableRefObject<number>;
}) {
  const map = useMap();

  useEffect(() => {
    const current = map.getCenter();
    if (
      Math.abs(current.lat - center.lat) < 0.0001 &&
      Math.abs(current.lng - center.lng) < 0.0001
    )
      return;
    programmaticMovesRef.current += 1;
    map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
  }, [center, map, programmaticMovesRef]);

  return null;
}

function Events({
  onMoveEnd,
  programmaticMovesRef,
}: {
  onMoveEnd?: Props["onMoveEnd"];
  programmaticMovesRef: MutableRefObject<number>;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const interactionRef = useRef(false);
  const onMoveEndRef = useRef<Props["onMoveEnd"]>(onMoveEnd);

  useEffect(() => {
    onMoveEndRef.current = onMoveEnd;
  }, [onMoveEnd]);

  const emitViewport = (map: L.Map, source: "auto" | "user") => {
    const bounds = map.getBounds();
    const center = bounds.getCenter();
    onMoveEndRef.current?.({
      center: { lat: center.lat, lng: center.lng },
      bounds: {
        north: bounds.getNorth(),
        south: bounds.getSouth(),
        east: bounds.getEast(),
        west: bounds.getWest(),
      },
      radiusKm: Math.max(1, Math.round(computeRadiusKm(bounds))),
      source,
    });
  };
  const map = useMapEvents({
    dragstart() {
      interactionRef.current = true;
    },
    zoomstart() {
      interactionRef.current = true;
    },
    move() {
      if (!onMoveEndRef.current) return;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        emitViewport(
          map,
          programmaticMovesRef.current > 0
            ? "auto"
            : interactionRef.current
              ? "user"
              : "auto",
        );
      }, 180);
    },
    moveend() {
      if (!onMoveEndRef.current) return;
      const source =
        programmaticMovesRef.current > 0
          ? "auto"
          : interactionRef.current
            ? "user"
            : "auto";
      emitViewport(map, source);
      if (programmaticMovesRef.current > 0) {
        programmaticMovesRef.current -= 1;
      }
      interactionRef.current = false;
    },
  });

  useEffect(() => {
    emitViewport(map, "auto");

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [map]);

  return null;
}

function FitToListings({
  listings,
  fitToListingsKey,
  selectedId,
  programmaticMovesRef,
}: {
  listings: Listing[];
  fitToListingsKey?: string;
  selectedId?: string | null;
  programmaticMovesRef: MutableRefObject<number>;
}) {
  const map = useMap();

  useEffect(() => {
    if (!fitToListingsKey || selectedId) return;

    const points = listings.filter(
      (listing) =>
        typeof listing.latitude === "number" &&
        typeof listing.longitude === "number",
    );

    if (!points.length) return;

    if (points.length === 1) {
      programmaticMovesRef.current += 1;
      map.setView(
        [points[0].latitude as number, points[0].longitude as number],
        13,
        {
          animate: true,
        },
      );
      return;
    }

    const bounds = L.latLngBounds(
      points.map(
        (listing) =>
          [listing.latitude as number, listing.longitude as number] as [
            number,
            number,
          ],
      ),
    );

    programmaticMovesRef.current += 1;
    map.fitBounds(bounds.pad(0.18), {
      animate: true,
      maxZoom: 12,
    });
  }, [fitToListingsKey, listings, map, programmaticMovesRef, selectedId]);

  return null;
}

function MarkersLayer({
  listings,
  hoveredId,
  selectedId,
  onMarkerClick,
  onMarkerHover,
}: Pick<
  Props,
  "listings" | "hoveredId" | "selectedId" | "onMarkerClick" | "onMarkerHover"
>) {
  const icon = (price: number, highlighted: boolean) =>
    L.divIcon({
      className: "price-marker",
      html: `<div class="map-price-pill${highlighted ? " map-price-pill--active" : ""}">R${price.toLocaleString()}</div>`,
      iconSize: [96, 42],
      iconAnchor: [48, 21],
    });

  const withCoords = listings.filter(
    (listing) =>
      typeof listing.latitude === "number" &&
      typeof listing.longitude === "number",
  );
  const buckets = new Map<string, typeof withCoords>();

  for (const listing of withCoords) {
    const key = `${(listing.latitude as number).toFixed(4)}_${(listing.longitude as number).toFixed(4)}`;
    const arr = buckets.get(key) || [];
    arr.push(listing);
    buckets.set(key, arr);
  }

  const positionedListings = Array.from(buckets.values()).flatMap((group) =>
    group.map((listing, index) => {
      if (group.length === 1) {
        return {
          listing,
          lat: listing.latitude as number,
          lng: listing.longitude as number,
        };
      }

      const angle = (2 * Math.PI * index) / group.length;
      const latOffset = Math.sin(angle) * 0.00022;
      const lngOffset = Math.cos(angle) * 0.00028;

      return {
        listing,
        lat: (listing.latitude as number) + latOffset,
        lng: (listing.longitude as number) + lngOffset,
      };
    }),
  );

  return (
    <>
      {positionedListings.map(({ listing, lat, lng }) => {
        const highlighted =
          hoveredId === listing.id || selectedId === listing.id;
        const bedrooms = listing.features?.find(
          (feature) => feature.key === "bedrooms",
        )?.value;
        const bathrooms = listing.features?.find(
          (feature) => feature.key === "bathrooms",
        )?.value;

        return (
          <Marker
            key={listing.id}
            position={[lat, lng]}
            icon={icon(listing.rentAmount, highlighted)}
            zIndexOffset={highlighted ? 1000 : 0}
            eventHandlers={{
              click: () => onMarkerClick?.(listing.id),
              mouseover: () => onMarkerHover?.(listing.id),
              mouseout: () => onMarkerHover?.(null),
            }}
          >
            <Popup>
              <div className="min-w-[220px] space-y-2">
                <div className="text-lg font-semibold text-neutral-900">
                  {listing.title}
                </div>
                <div className="text-sm text-neutral-600">
                  {listing.city}
                  {listing.province ? `, ${listing.province}` : ""}
                </div>
                <div className="text-base font-bold text-primary-700">
                  R{listing.rentAmount.toLocaleString()}
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-neutral-600">
                  {listing.listingType && (
                    <span className="badge badge-neutral">
                      {listing.listingType}
                    </span>
                  )}
                  {bedrooms && <span>{bedrooms} bed</span>}
                  {bathrooms && <span>{bathrooms} bath</span>}
                </div>
                {listing.description && (
                  <p className="text-sm text-neutral-600">
                    {listing.description}
                  </p>
                )}
                <Link
                  href={`/listings/${listing.id}`}
                  className="btn-primary inline-flex"
                >
                  View
                </Link>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}

export default function MapWithPriceMarkers({
  listings,
  center,
  selectedListing,
  selectedId,
  onMoveEnd,
  onMarkerClick,
  onMarkerHover,
  hoveredId,
  fitToListingsKey,
}: Props) {
  const programmaticMovesRef = useRef(0);
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  const useMapbox = !!token;
  const mapboxUrl = `https://api.mapbox.com/styles/v1/mapbox/streets-v11/tiles/{z}/{x}/{y}?access_token=${token}`;
  const mapboxAttrib =
    '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={12}
      style={{ height: "60vh", width: "100%" }}
      scrollWheelZoom
    >
      <SyncCenter
        programmaticMovesRef={programmaticMovesRef}
        center={
          selectedListing &&
          typeof selectedListing.latitude === "number" &&
          typeof selectedListing.longitude === "number"
            ? { lat: selectedListing.latitude, lng: selectedListing.longitude }
            : center
        }
      />
      <FitToListings
        listings={listings}
        fitToListingsKey={fitToListingsKey}
        selectedId={selectedId}
        programmaticMovesRef={programmaticMovesRef}
      />
      <TileLayer
        attribution={
          useMapbox
            ? mapboxAttrib
            : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
        url={
          useMapbox
            ? mapboxUrl
            : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        }
      />
      <Events
        onMoveEnd={onMoveEnd}
        programmaticMovesRef={programmaticMovesRef}
      />
      <MarkersLayer
        listings={listings}
        hoveredId={hoveredId}
        selectedId={selectedId}
        onMarkerClick={onMarkerClick}
        onMarkerHover={onMarkerHover}
      />
    </MapContainer>
  );
}
