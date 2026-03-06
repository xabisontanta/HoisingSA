"use client";

import { useEffect, useState } from "react";
import { ListingType, SOUTH_AFRICAN_PROVINCES } from "@housing-listings/shared";
import {
  AdjustmentsHorizontalIcon,
  ChevronDownIcon,
  HomeIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const PROPERTY_TYPE_OPTIONS = [
  { value: "", label: "All Properties" },
  { value: ListingType.FLAT, label: "Flats" },
  { value: ListingType.BACKROOM, label: "Backrooms" },
  { value: ListingType.SHACK, label: "Shacks" },
  { value: ListingType.HOUSE, label: "Houses" },
  { value: ListingType.APARTMENT, label: "Apartments" },
  { value: ListingType.ROOM, label: "Rooms" },
];

const BED_BATH_OPTIONS = ["", "1", "2", "3", "4", "5"];

type Props = {
  initial: {
    listingType?: string;
    minRent: string;
    maxRent: string;
    query: string;
    city: string;
    province?: string;
    bedrooms?: string;
    bathrooms?: string;
    sortBy?: string;
    hasElectricity?: boolean;
    hasWater?: boolean;
    hasParking?: boolean;
  };
  onChange: (next: Record<string, string | undefined>) => void;
};

function formatRoomCount(
  value: string,
  emptyLabel: string,
  singular: string,
  plural: string,
) {
  if (!value) return emptyLabel;
  if (value === "5") return `5+ ${plural}`;
  return `${value} ${value === "1" ? singular : plural}`;
}

export function SearchFilters({ initial, onChange }: Props) {
  const [listingType, setListingType] = useState(initial.listingType || "");
  const [minRent, setMinRent] = useState(initial.minRent || "");
  const [maxRent, setMaxRent] = useState(initial.maxRent || "");
  const [query, setQuery] = useState(initial.query || "");
  const [city, setCity] = useState(initial.city || "");
  const [province, setProvince] = useState(initial.province || "");
  const [bedrooms, setBedrooms] = useState(initial.bedrooms || "");
  const [bathrooms, setBathrooms] = useState(initial.bathrooms || "");
  const [sortBy, setSortBy] = useState(initial.sortBy || "date_desc");
  const [hasElectricity, setHasElectricity] = useState(
    !!initial.hasElectricity,
  );
  const [hasWater, setHasWater] = useState(!!initial.hasWater);
  const [hasParking, setHasParking] = useState(!!initial.hasParking);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    setListingType(initial.listingType || "");
    setMinRent(initial.minRent || "");
    setMaxRent(initial.maxRent || "");
    setQuery(initial.query || "");
    setCity(initial.city || "");
    setProvince(initial.province || "");
    setBedrooms(initial.bedrooms || "");
    setBathrooms(initial.bathrooms || "");
    setSortBy(initial.sortBy || "date_desc");
    setHasElectricity(!!initial.hasElectricity);
    setHasWater(!!initial.hasWater);
    setHasParking(!!initial.hasParking);
    setShowAdvanced(
      Boolean(
        initial.query ||
          initial.city ||
          initial.bedrooms ||
          initial.bathrooms ||
          initial.hasElectricity ||
          initial.hasWater ||
          initial.hasParking ||
          (initial.sortBy && initial.sortBy !== "date_desc"),
      ),
    );
  }, [
    initial.bathrooms,
    initial.bedrooms,
    initial.city,
    initial.hasElectricity,
    initial.hasParking,
    initial.hasWater,
    initial.listingType,
    initial.maxRent,
    initial.minRent,
    initial.province,
    initial.query,
    initial.sortBy,
  ]);

  const apply = () => {
    onChange({
      listingType: listingType || undefined,
      minRent: minRent || undefined,
      maxRent: maxRent || undefined,
      q: query.trim() || undefined,
      city: city.trim() || undefined,
      province: province || undefined,
      bedrooms: bedrooms || undefined,
      bathrooms: bathrooms || undefined,
      sortBy: sortBy !== "date_desc" ? sortBy : undefined,
      hasElectricity: hasElectricity ? "true" : undefined,
      hasWater: hasWater ? "true" : undefined,
      hasParking: hasParking ? "true" : undefined,
      type: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      location: undefined,
      query: undefined,
    });
  };

  const clearAll = () => {
    setListingType("");
    setMinRent("");
    setMaxRent("");
    setQuery("");
    setCity("");
    setProvince("");
    setBedrooms("");
    setBathrooms("");
    setSortBy("date_desc");
    setHasElectricity(false);
    setHasWater(false);
    setHasParking(false);
    setShowAdvanced(false);

    onChange({
      listingType: undefined,
      minRent: undefined,
      maxRent: undefined,
      q: undefined,
      city: undefined,
      province: undefined,
      bedrooms: undefined,
      bathrooms: undefined,
      sortBy: undefined,
      hasElectricity: undefined,
      hasWater: undefined,
      hasParking: undefined,
      type: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      location: undefined,
      query: undefined,
    });
  };

  return (
    <div className="card p-6 sm:p-8">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          apply();
        }}
        className="space-y-4"
      >
        <div className="relative">
          <label htmlFor="search-keyword" className="sr-only">
            Search by province, city, suburb or keyword
          </label>
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
            <input
              id="search-keyword"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by province, city, suburb or keyword"
              className="input bg-white pl-10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <label htmlFor="search-province" className="sr-only">
              Province
            </label>
            <div className="relative">
              <MapPinIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
              <select
                id="search-province"
                value={province}
                onChange={(event) => setProvince(event.target.value)}
                className="input appearance-none bg-white pl-10 pr-10"
              >
                <option value="">All Provinces</option>
                {SOUTH_AFRICAN_PROVINCES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
            </div>
          </div>

          <div className="relative">
            <label htmlFor="search-property-type" className="sr-only">
              Property type
            </label>
            <div className="relative">
              <HomeIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
              <select
                id="search-property-type"
                value={listingType}
                onChange={(event) => setListingType(event.target.value)}
                className="input appearance-none bg-white pl-10 pr-10"
              >
                {PROPERTY_TYPE_OPTIONS.map((type) => (
                  <option key={type.value || "all"} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
            </div>
          </div>

          <div className="relative">
            <label htmlFor="search-min-price" className="sr-only">
              Min price
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
                R
              </span>
              <input
                id="search-min-price"
                type="number"
                placeholder="Min Price"
                value={minRent}
                onChange={(event) => setMinRent(event.target.value)}
                className="input pl-8"
                min="0"
                step="100"
              />
            </div>
          </div>

          <div className="relative">
            <label htmlFor="search-max-price" className="sr-only">
              Max price
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
                R
              </span>
              <input
                id="search-max-price"
                type="number"
                placeholder="Max Price"
                value={maxRent}
                onChange={(event) => setMaxRent(event.target.value)}
                className="input pl-8"
                min="0"
                step="100"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-2 sm:flex-row">
          <button
            type="submit"
            className="btn-primary btn-lg flex flex-1 items-center justify-center space-x-2"
          >
            <MagnifyingGlassIcon className="h-5 w-5" />
            <span>Search Properties</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAdvanced((current) => !current)}
            className="btn-outline btn-lg flex items-center justify-center space-x-2 sm:min-w-[230px]"
          >
            <AdjustmentsHorizontalIcon className="h-5 w-5" />
            <span>{showAdvanced ? "Hide Advanced" : "Advanced Search"}</span>
          </button>
        </div>

        {showAdvanced && (
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="relative">
                <label htmlFor="search-city" className="sr-only">
                  City or suburb
                </label>
                <div className="relative">
                  <MapPinIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
                  <input
                    id="search-city"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="City or suburb"
                    className="input bg-white pl-10"
                  />
                </div>
              </div>

              <div className="relative">
                <label htmlFor="search-bedrooms" className="sr-only">
                  Bedrooms
                </label>
                <div className="relative">
                  <select
                    id="search-bedrooms"
                    value={bedrooms}
                    onChange={(event) => setBedrooms(event.target.value)}
                    className="input appearance-none bg-white pr-10"
                  >
                    {BED_BATH_OPTIONS.map((value) => (
                      <option key={value || "any-bedrooms"} value={value}>
                        {formatRoomCount(
                          value,
                          "Any Bedrooms",
                          "Bedroom",
                          "Bedrooms",
                        )}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
                </div>
              </div>

              <div className="relative">
                <label htmlFor="search-bathrooms" className="sr-only">
                  Bathrooms
                </label>
                <div className="relative">
                  <select
                    id="search-bathrooms"
                    value={bathrooms}
                    onChange={(event) => setBathrooms(event.target.value)}
                    className="input appearance-none bg-white pr-10"
                  >
                    {BED_BATH_OPTIONS.map((value) => (
                      <option key={value || "any-bathrooms"} value={value}>
                        {formatRoomCount(
                          value,
                          "Any Bathrooms",
                          "Bathroom",
                          "Bathrooms",
                        )}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="flex flex-wrap gap-3">
                {[
                  {
                    checked: hasElectricity,
                    label: "Electricity",
                    onChange: setHasElectricity,
                  },
                  { checked: hasWater, label: "Water", onChange: setHasWater },
                  {
                    checked: hasParking,
                    label: "Parking",
                    onChange: setHasParking,
                  },
                ].map((item) => (
                  <label
                    key={item.label}
                    className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-700"
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(event) => item.onChange(event.target.checked)}
                      className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                    />
                    {item.label}
                  </label>
                ))}
              </div>

              <div className="relative min-w-0 md:min-w-[220px]">
                <label htmlFor="search-sort" className="sr-only">
                  Sort by
                </label>
                <div className="relative">
                  <select
                    id="search-sort"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    className="input appearance-none bg-white pr-10"
                  >
                    <option value="date_desc">Newest First</option>
                    <option value="date_asc">Oldest First</option>
                    <option value="rent_asc">Price: Low to High</option>
                    <option value="rent_desc">Price: High to Low</option>
                    <option value="distance">Nearest First</option>
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-neutral-200 pt-4 text-sm text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
              <p>
                Use advanced search for keywords, suburb matching, room counts,
                and amenity filters.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-2 font-medium text-primary-700 hover:text-primary-800"
              >
                <XMarkIcon className="h-4 w-4" />
                Clear All
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
