'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Bookmark,
  Compass,
  List,
  Map as MapIcon,
  Navigation,
  PhoneCall,
  Search,
  Square,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

const HospitalMap = dynamic(() => import('@/components/HospitalMap'), { ssr: false });

interface HospitalItem {
  id: string;
  name: string;
  type: string;
  address: string;
  city: string;
  state: string;
  phone: string | null;
  emergency_available: boolean;
  latitude: number;
  longitude: number;
  services: string[];
  is_verified: boolean;
  source: string;
  distanceKm: number | null;
}

export default function HospitalsFinderPage() {
  const { user, pushToast } = useApp();
  const [hospitals, setHospitals] = useState<HospitalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'both' | 'map' | 'list'>('both');
  const [q, setQ] = useState('');
  const [emergencyOnly, setEmergencyOnly] = useState(false);

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [trackingLive, setTrackingLive] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [providerError, setProviderError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const fetchHospitals = useCallback(
    async (lat?: number, lng?: number) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (lat !== undefined && lng !== undefined) {
          params.set('lat', String(lat));
          params.set('lng', String(lng));
        }
        if (q) params.set('q', q);
        if (emergencyOnly) params.set('emergencyOnly', 'true');

        const res = await fetch(`/api/hospitals?${params.toString()}`);
        const data = await res.json();
        setHospitals(data.hospitals || []);
        setProviderError(data.liveProviderError || null);
      } catch {
        setProviderError('Network error loading hospital directory.');
      } finally {
        setLoading(false);
      }
    },
    [q, emergencyOnly]
  );

  useEffect(() => {
    fetchHospitals(coords?.lat, coords?.lng);
  }, [fetchHospitals, coords]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  function requestCurrentLocation() {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        pushToast('success', 'Located your current position for nearby hospitals.');
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError('Location permission was denied. You can still search hospitals by city or name below.');
        } else {
          setGeoError('Current location is unavailable right now.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function toggleLiveTracking() {
    setGeoError(null);
    if (trackingLive) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      watchIdRef.current = null;
      setTrackingLive(false);
      pushToast('info', 'Stopped live GPS tracking.');
      return;
    }

    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setTrackingLive(true);
      },
      () => {
        setGeoError('Unable to stream live GPS updates.');
        setTrackingLive(false);
      },
      { enableHighAccuracy: true, maximumAge: 10000 }
    );
  }

  async function saveHospital(h: HospitalItem) {
    if (!user) {
      pushToast('info', 'Sign in to save hospitals to your dashboard.');
      return;
    }
    const res = await fetch('/api/trusted-contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'save_hospital',
        name: h.name,
        address: h.address,
        phone: h.phone,
        latitude: h.latitude,
        longitude: h.longitude,
      }),
    });
    if (res.ok) pushToast('success', 'Hospital saved.');
    else pushToast('error', 'Could not save hospital.');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Nearby Hospital & Mental Care Finder
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Uses live browser GPS (with your explicit permission) + OpenStreetMap Overpass API & verified public centers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={requestCurrentLocation}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 text-xs font-semibold"
          >
            <Compass className="w-4 h-4" /> My Current Location
          </button>
          <button
            type="button"
            onClick={toggleLiveTracking}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold border ${
              trackingLive
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-slate-300 dark:border-slate-700'
            }`}
          >
            {trackingLive ? <Square className="w-3.5 h-3.5" /> : <Navigation className="w-3.5 h-3.5" />}
            {trackingLive ? 'Stop Live Tracking' : 'Start Live GPS Watch'}
          </button>
        </div>
      </div>

      {geoError && (
        <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-3 text-sm text-amber-900 dark:text-amber-200">
          {geoError}
        </div>
      )}
      {providerError && (
        <div className="rounded-xl border border-slate-300 bg-slate-100 dark:bg-slate-900 p-3 text-xs text-slate-600 dark:text-slate-300">
          {providerError} Showing verified registry centers.
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search hospital name, city, or address..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={emergencyOnly}
              onChange={(e) => setEmergencyOnly(e.target.checked)}
              className="rounded border-slate-300"
            />
            Emergency Services Only
          </label>
        </div>

        <div className="flex gap-1.5">
          {(['both', 'map', 'list'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 capitalize ${
                viewMode === mode ? 'bg-slate-900 text-white dark:bg-slate-700' : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              {mode === 'map' && <MapIcon className="w-3.5 h-3.5" />}
              {mode === 'list' && <List className="w-3.5 h-3.5" />}
              {mode}
            </button>
          ))}
        </div>
      </div>

      {viewMode !== 'list' && <HospitalMap userCoords={coords} hospitals={hospitals} />}

      {viewMode !== 'map' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            <div className="col-span-2 text-center py-8 text-slate-500">Searching nearby facilities...</div>
          ) : hospitals.length === 0 ? (
            <div className="col-span-2 rounded-2xl border border-dashed p-8 text-center text-slate-500">
              No facilities match your filter.
            </div>
          ) : (
            hospitals.map((h) => (
              <div
                key={h.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-slate-900 dark:text-white">{h.name}</h2>
                    <p className="text-xs text-slate-500 capitalize">
                      {h.type.replace('_', ' ')} {h.distanceKm !== null ? `• ${h.distanceKm} km away` : ''}
                    </p>
                  </div>
                  {h.emergency_available && (
                    <span className="rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 px-2.5 py-0.5 text-[11px] font-semibold">
                      Emergency
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">{h.address}</p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {h.phone && (
                    <a
                      href={`tel:${h.phone}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-tealcare-600 text-white px-3 py-1.5 text-xs font-semibold"
                    >
                      <PhoneCall className="w-3.5 h-3.5" /> {h.phone}
                    </a>
                  )}
                  <a
                    href={`https://www.openstreetmap.org/directions?from=${coords ? `${coords.lat},${coords.lng}` : ''}&to=${h.latitude},${h.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
                  >
                    <Navigation className="w-3.5 h-3.5" /> Directions
                  </a>
                  <button
                    type="button"
                    onClick={() => saveHospital(h)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
                  >
                    <Bookmark className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
