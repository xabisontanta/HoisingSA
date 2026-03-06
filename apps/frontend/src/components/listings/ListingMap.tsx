"use client";

import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";

export default function ListingMap({ lat, lng, title }: { lat: number; lng: number; title: string }) {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  const useMapbox = !!token;
  const mapboxUrl = `https://api.mapbox.com/styles/v1/mapbox/streets-v11/tiles/{z}/{x}/{y}?access_token=${token}`;
  const mapboxAttrib = '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> © <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  const icon = L.divIcon({
    className: 'price-marker',
    html: `<div class="px-2 py-1 bg-primary-600 text-white border border-primary-600 rounded-full shadow text-xs font-semibold">${title}</div>`,
    iconSize: [10,10],
    iconAnchor: [10,10],
  });

  return (
    <MapContainer center={[lat, lng]} zoom={14} style={{ height: "300px", width: "100%" }} scrollWheelZoom>
      <TileLayer attribution={useMapbox ? mapboxAttrib : '&copy; OpenStreetMap contributors'} url={useMapbox ? mapboxUrl : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'} />
      <Marker position={[lat, lng]} icon={icon} />
    </MapContainer>
  );
}

