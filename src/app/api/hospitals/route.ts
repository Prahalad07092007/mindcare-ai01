import { NextResponse } from 'next/server';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { VERIFIED_PUBLIC_CENTERS } from '@/lib/data/verified-helplines';

export const dynamic = 'force-dynamic';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const latParam = searchParams.get('lat');
  const lngParam = searchParams.get('lng');
  const q = searchParams.get('q')?.trim().toLowerCase() || '';
  const emergencyOnly = searchParams.get('emergencyOnly') === 'true';
  const radiusMeters = Math.min(Number(searchParams.get('radius')) || 10000, 25000);

  const hasCoords =
    latParam !== null &&
    lngParam !== null &&
    !isNaN(Number(latParam)) &&
    !isNaN(Number(lngParam));
  const userLat = hasCoords ? Number(latParam) : null;
  const userLng = hasCoords ? Number(lngParam) : null;

  const status = getIntegrationStatus();
  let dbHospitals = VERIFIED_PUBLIC_CENTERS.map((h) => ({ ...h }));

  if (status.supabase.configured) {
    const client = getSupabaseServiceClient() || getSupabaseAnonServerClient();
    if (client) {
      const { data } = await client.from('hospitals').select('*').limit(50);
      if (data && data.length > 0) {
        dbHospitals = (data as Array<{
          id: string;
          name: string;
          type: 'hospital' | 'mental_health_center' | 'clinic' | 'emergency_center';
          address: string;
          city: string;
          state: string;
          country: string;
          phone: string | null;
          emergency_available: boolean;
          latitude: number;
          longitude: number;
          website: string | null;
          services: string[] | null;
          is_verified: boolean;
        }>).map((row) => ({
          id: row.id,
          name: row.name,
          type: row.type,
          address: row.address,
          city: row.city,
          state: row.state,
          country: row.country,
          phone: row.phone,
          emergency_available: row.emergency_available,
          latitude: row.latitude,
          longitude: row.longitude,
          website: row.website,
          services: row.services || [],
          is_verified: row.is_verified,
          source: 'verified_registry' as const,
        }));
      }
    }
  }

  let liveResults: typeof dbHospitals = [];
  let liveProviderError: string | null = null;

  if (hasCoords && userLat !== null && userLng !== null) {
    // Use real OpenStreetMap Overpass API for live nearby hospitals & mental health clinics
    const overpassQuery = `
      [out:json][timeout:12];
      (
        node["amenity"~"hospital|clinic"](around:${radiusMeters},${userLat},${userLng});
        way["amenity"~"hospital|clinic"](around:${radiusMeters},${userLat},${userLng});
        node["healthcare"~"psychiatry|mental_health|hospital|clinic"](around:${radiusMeters},${userLat},${userLng});
      );
      out center 25;
    `;
    try {
      const osmRes = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(overpassQuery)}`,
      });
      if (osmRes.ok) {
        const osmJson = await osmRes.json();
        const elements = Array.isArray(osmJson?.elements) ? osmJson.elements : [];
        liveResults = elements
          .filter((el: { tags?: { name?: string }; lat?: number; center?: { lat?: number } }) =>
            Boolean(el.tags?.name && (el.lat || el.center?.lat))
          )
          .map(
            (el: {
              id: number;
              lat?: number;
              lon?: number;
              center?: { lat: number; lon: number };
              tags: Record<string, string>;
            }) => {
              const lat = el.lat ?? el.center!.lat;
              const lon = el.lon ?? el.center!.lon;
              const isEmergency = el.tags.emergency === 'yes' || el.tags.amenity === 'hospital';
              const isMental =
                (el.tags.healthcare || '').includes('psych') ||
                (el.tags.name || '').toLowerCase().includes('mental') ||
                (el.tags.name || '').toLowerCase().includes('psych');
              return {
                id: `osm-${el.id}`,
                name: el.tags.name,
                type: (isMental ? 'mental_health_center' : el.tags.amenity === 'hospital' ? 'hospital' : 'clinic') as
                  | 'hospital'
                  | 'mental_health_center'
                  | 'clinic',
                address:
                  [el.tags['addr:street'], el.tags['addr:city'], el.tags['addr:postcode']]
                    .filter(Boolean)
                    .join(', ') || 'OpenStreetMap verified facility location',
                city: el.tags['addr:city'] || '',
                state: el.tags['addr:state'] || '',
                country: el.tags['addr:country'] || 'India',
                phone: el.tags.phone || el.tags['contact:phone'] || null,
                emergency_available: isEmergency,
                latitude: lat,
                longitude: lon,
                website: el.tags.website || null,
                services: isMental ? ['Mental Health / Psychiatry'] : ['General & Emergency Healthcare'],
                is_verified: false,
                source: 'openstreetmap' as const,
              };
            }
          );
      } else {
        liveProviderError = `OpenStreetMap Overpass returned status ${osmRes.status}`;
      }
    } catch {
      liveProviderError = 'Unable to reach live OpenStreetMap Overpass service right now.';
    }
  }

  const combined = [...liveResults, ...dbHospitals]
    .map((h) => ({
      ...h,
      distanceKm:
        hasCoords && userLat !== null && userLng !== null
          ? haversineKm(userLat, userLng, h.latitude, h.longitude)
          : null,
    }))
    .filter((h) => {
      if (emergencyOnly && !h.emergency_available) return false;
      if (q) {
        const hay = `${h.name} ${h.city} ${h.state} ${h.address}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    })
    .sort((a, b) => {
      if (a.distanceKm !== null && b.distanceKm !== null) return a.distanceKm - b.distanceKm;
      return a.name.localeCompare(b.name);
    });

  return NextResponse.json({
    hospitals: combined,
    liveProvider: 'openstreetmap',
    liveProviderError,
  });
}
