"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MagnifyingGlassIcon,
  MapPinIcon,
  HomeIcon,
  CurrencyDollarIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/outline";

const propertyTypes = [
  { value: "", label: "All Properties" },
  { value: "FLAT", label: "Flats" },
  { value: "BACKROOM", label: "Backrooms" },
  { value: "SHACK", label: "Shacks" },
  { value: "HOUSE", label: "Houses" },
];

const provinces = [
  { value: "", label: "All Provinces" },
  { value: "Western Cape", label: "Western Cape" },
  { value: "Gauteng", label: "Gauteng" },
  { value: "KwaZulu-Natal", label: "KwaZulu-Natal" },
  { value: "Eastern Cape", label: "Eastern Cape" },
  { value: "Free State", label: "Free State" },
  { value: "Limpopo", label: "Limpopo" },
  { value: "Mpumalanga", label: "Mpumalanga" },
  { value: "North West", label: "North West" },
  { value: "Northern Cape", label: "Northern Cape" },
];

export function Hero() {
  const [searchForm, setSearchForm] = useState({
    keyword: "",
    province: "",
    propertyType: "",
    minPrice: "",
    maxPrice: "",
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();

    if (searchForm.keyword) params.set("q", searchForm.keyword);
    if (searchForm.province) params.set("province", searchForm.province);
    if (searchForm.propertyType) params.set("type", searchForm.propertyType);
    if (searchForm.minPrice) params.set("minRent", searchForm.minPrice);
    if (searchForm.maxPrice) params.set("maxRent", searchForm.maxPrice);

    window.location.href = `/search?${params.toString()}`;
  };

  return (
    <section className="relative bg-gradient-to-br from-primary-50 via-white to-secondary-50 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-secondary-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-primary-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative container-custom section-padding">
        <div className="text-center max-w-4xl mx-auto">
          {/* Main heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 mb-6">
            Find Your Perfect <span className="text-gradient">Home</span> in
            South Africa
          </h1>

          <p className="text-lg sm:text-xl text-neutral-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Discover quality flats, backrooms, and informal settlements with
            ML-powered quality assessment, verified landlords, and secure local
            payments.
          </p>

          {/* Trust indicators */}
          <div className="flex flex-wrap justify-center items-center gap-6 mb-12 text-sm text-neutral-600">
            <div className="flex items-center space-x-2">
              <CheckBadgeIcon className="w-5 h-5 text-primary-600" />
              <span>Verified Landlords</span>
            </div>
            <div className="flex items-center space-x-2">
              <HomeIcon className="w-5 h-5 text-primary-600" />
              <span>Quality Assessed</span>
            </div>
            <div className="flex items-center space-x-2">
              <CurrencyDollarIcon className="w-5 h-5 text-primary-600" />
              <span>Local Payments</span>
            </div>
          </div>

          {/* Search form */}
          <div className="bg-white rounded-2xl shadow-strong p-6 sm:p-8 max-w-4xl mx-auto">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="relative">
                <label htmlFor="keyword" className="sr-only">
                  Search by province, city, suburb or keyword
                </label>
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    id="keyword"
                    type="text"
                    placeholder="Search by province, city, suburb or keyword"
                    value={searchForm.keyword}
                    onChange={(e) =>
                      setSearchForm({
                        ...searchForm,
                        keyword: e.target.value,
                      })
                    }
                    className="input pl-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Location */}
                <div className="relative">
                  <label htmlFor="location" className="sr-only">
                    Province
                  </label>
                  <div className="relative">
                    <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <select
                      id="location"
                      value={searchForm.province}
                      onChange={(e) =>
                        setSearchForm({
                          ...searchForm,
                          province: e.target.value,
                        })
                      }
                      className="input pl-10 appearance-none bg-white"
                    >
                      {provinces.map((province) => (
                        <option key={province.value} value={province.value}>
                          {province.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Property Type */}
                <div className="relative">
                  <label htmlFor="propertyType" className="sr-only">
                    Property Type
                  </label>
                  <div className="relative">
                    <HomeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <select
                      id="propertyType"
                      value={searchForm.propertyType}
                      onChange={(e) =>
                        setSearchForm({
                          ...searchForm,
                          propertyType: e.target.value,
                        })
                      }
                      className="input pl-10 appearance-none bg-white"
                    >
                      {propertyTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Min Price */}
                <div className="relative">
                  <label htmlFor="minPrice" className="sr-only">
                    Min Price
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 text-sm">
                      R
                    </span>
                    <input
                      type="number"
                      id="minPrice"
                      placeholder="Min Price"
                      value={searchForm.minPrice}
                      onChange={(e) =>
                        setSearchForm({
                          ...searchForm,
                          minPrice: e.target.value,
                        })
                      }
                      className="input pl-8"
                      min="0"
                      step="100"
                    />
                  </div>
                </div>

                {/* Max Price */}
                <div className="relative">
                  <label htmlFor="maxPrice" className="sr-only">
                    Max Price
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 text-sm">
                      R
                    </span>
                    <input
                      type="number"
                      id="maxPrice"
                      placeholder="Max Price"
                      value={searchForm.maxPrice}
                      onChange={(e) =>
                        setSearchForm({
                          ...searchForm,
                          maxPrice: e.target.value,
                        })
                      }
                      className="input pl-8"
                      min="0"
                      step="100"
                    />
                  </div>
                </div>
              </div>

              {/* Search button */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  type="submit"
                  className="btn-primary btn-lg flex-1 flex items-center justify-center space-x-2"
                >
                  <MagnifyingGlassIcon className="w-5 h-5" />
                  <span>Search Properties</span>
                </button>
                <Link
                  href="/search"
                  className="btn-outline btn-lg flex items-center justify-center space-x-2"
                >
                  <span>Advanced Search</span>
                </Link>
              </div>
            </form>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mt-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 mb-2">
                1,200+
              </div>
              <div className="text-sm text-neutral-600">Active Listings</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 mb-2">
                500+
              </div>
              <div className="text-sm text-neutral-600">Verified Landlords</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 mb-2">
                95%
              </div>
              <div className="text-sm text-neutral-600">Quality Score</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 mb-2">
                24/7
              </div>
              <div className="text-sm text-neutral-600">Support</div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </section>
  );
}
