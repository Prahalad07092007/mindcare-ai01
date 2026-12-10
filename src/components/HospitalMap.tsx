'use client';

import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

export interface MapHospital {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  latitude: number;
  longitude: number;
  emergency_available: boolean;
  distanceKm: number | null;
}

export default function HospitalMap({
  userCoords,
  hospitals,
}: {
  userCoords: { lat: number; lng: number } | null;
  hospitals: MapHospital[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import('leaflet').Map | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderMap() {
      if (!containerRef.current) return;
      const L = (await import('leaflet')).default;
      if (cancelled) return;

      const centerLat = userCoords?.lat ?? hospitals[0]?.latitude ?? 12.9716;
      const centerLng = userCoords?.lng ?? hospitals[0]?.longitude ?? 77.5946;

      if (!mapRef.current) {
        mapRef.current = L.map(containerRef.current).setView([centerLat, centerLng], userCoords ? 13 : 5);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(mapRef.current);
      } else {
        mapRef.current.setView([centerLat, centerLng], userCoords ? 13 : 5);
      }

      const map = mapRef.current;
      // Clear existing circle markers / layers except tileLayer
      map.eachLayer((layer) => {
        if (!(layer instanceof L.TileLayer)) {
          map.removeLayer(layer);
        }
      });

      if (userCoords) {
        L.circleMarker([userCoords.lat, userCoords.lng], {
          radius: 9,
          color: '#1659b0',
          fillColor: '#2d8cf0',
          fillOpacity: 0.9,
        })
          .addTo(map)
          .bindPopup('<strong>Your Current Location</strong>');
      }

      hospitals.forEach((h) => {
        L.circleMarker([h.latitude, h.longitude], {
          radius: 8,
          color: h.emergency_available ? '#e11d48' : '#1b8d87',
          fillColor: h.emergency_available ? '#f43f5e' : '#24afa6',
          fillOpacity: 0.85,
        })
          .addTo(map)
          .bindPopup(
            `<strong>${h.name}</strong><br/>${h.address}${
              h.distanceKm !== null ? `<br/>Distance: ${h.distanceKm} km` : ''
            }`
          );
      });
    }

    renderMap();
    return () => {
      cancelled = true;
    };
  }, [userCoords, hospitals]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return <div ref={containerRef} className="w-full h-[380px] rounded-2xl border border-slate-200 dark:border-slate-800 z-10" />;
}
