'use client';

import { useState, useEffect } from 'react';
import { MapPinIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
  initialLat?: number;
  initialLng?: number;
}

export function LocationPicker({ onLocationSelect, initialLat, initialLng }: LocationPickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
    address?: string;
  } | null>(
    initialLat && initialLng ? { lat: initialLat, lng: initialLng } : null
  );

  // Mock geocoding function (in production, you'd use Google Maps API or similar)
  const searchLocation = async (query: string) => {
    if (!query.trim()) return;

    setIsSearching(true);
    
    try {
      // Mock search results for South African cities
      const mockResults = [
        { name: 'Johannesburg, Gauteng', lat: -26.2041, lng: 28.0473 },
        { name: 'Cape Town, Western Cape', lat: -33.9249, lng: 18.4241 },
        { name: 'Durban, KwaZulu-Natal', lat: -29.8587, lng: 31.0218 },
        { name: 'Pretoria, Gauteng', lat: -25.7479, lng: 28.2293 },
        { name: 'Port Elizabeth, Eastern Cape', lat: -33.9608, lng: 25.6022 },
      ];

      // Simple search matching
      const results = mockResults.filter(result =>
        result.name.toLowerCase().includes(query.toLowerCase())
      );

      if (results.length > 0) {
        const location = results[0];
        setSelectedLocation({
          lat: location.lat,
          lng: location.lng,
          address: location.name,
        });
        onLocationSelect(location.lat, location.lng);
      }
    } catch (error) {
      console.error('Error searching location:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setSelectedLocation({
          lat: latitude,
          lng: longitude,
          address: 'Current Location',
        });
        onLocationSelect(latitude, longitude);
      },
      (error) => {
        console.error('Error getting current location:', error);
        alert('Unable to get your current location. Please search for your address instead.');
      }
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchLocation(searchQuery);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          Property Location
        </label>
        <p className="text-sm text-neutral-500 mb-4">
          Search for your property's location or use your current location.
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="flex space-x-2">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-neutral-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            placeholder="Search for city, suburb, or address..."
          />
        </div>
        <button
          type="submit"
          disabled={isSearching || !searchQuery.trim()}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSearching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Current Location Button */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={getCurrentLocation}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 border border-primary-200 rounded-lg hover:bg-primary-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <MapPinIcon className="h-4 w-4" />
          <span>Use Current Location</span>
        </button>
      </div>

      {/* Selected Location Display */}
      {selectedLocation && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <MapPinIcon className="h-5 w-5 text-green-600 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-medium text-green-900">Location Selected</h4>
              {selectedLocation.address && (
                <p className="text-sm text-green-700 mt-1">{selectedLocation.address}</p>
              )}
              <p className="text-xs text-green-600 mt-1">
                Coordinates: {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Map Placeholder */}
      <div className="bg-neutral-100 border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center">
        <MapPinIcon className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
        <div className="text-sm text-neutral-600">
          {selectedLocation ? (
            <div>
              <p className="font-medium">Location marked on map</p>
              <p className="text-neutral-500">Interactive map would be displayed here</p>
            </div>
          ) : (
            <div>
              <p className="font-medium">No location selected</p>
              <p className="text-neutral-500">Search for a location or use current location</p>
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Location Tips</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Be as specific as possible with your address</li>
                <li>Include suburb or area name for better visibility</li>
                <li>Accurate location helps tenants find your property easily</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
