import { NextResponse } from 'next/server';

export interface EarthquakeEvent {
  id: string;
  source: 'BMKG' | 'USGS';
  magnitude: number;
  depthKm: number;
  region: string;
  lat: number;
  lon: number;
  timeIso: string;
  timeMs: number;
  tsunamiWarning: boolean;
  tsunamiNote?: string;
  feltNote?: string;
  url: string;
}

function parseBmkgCoord(rawCoord?: string): { lat: number; lon: number } | null {
  if (!rawCoord || typeof rawCoord !== 'string') return null;
  const parts = rawCoord.split(',').map((s) => Number(s.trim()));
  if (parts.length !== 2 || !Number.isFinite(parts[0]) || !Number.isFinite(parts[1])) {
    return null;
  }
  return { lat: parts[0], lon: parts[1] };
}

function parseDepthKm(rawDepth?: string): number {
  if (!rawDepth) return 10;
  const match = String(rawDepth).match(/[\d.]+/);
  return match ? Math.round(Number(match[0])) : 10;
}

function parseBmkgRecord(rec: Record<string, any>, idx: number): EarthquakeEvent | null {
  const coords = parseBmkgCoord(rec?.Coordinates);
  if (!coords) return null;
  const mag = Number(rec?.Magnitude);
  if (!Number.isFinite(mag)) return null;
  const timeIso = typeof rec?.DateTime === 'string' ? rec.DateTime : new Date().toISOString();
  const timeMs = Date.parse(timeIso) || Date.now();
  const potensi = typeof rec?.Potensi === 'string' ? rec.Potensi : '';
  const tsunamiWarning =
    potensi.toLowerCase().includes('berpotensi tsunami') &&
    !potensi.toLowerCase().includes('tidak berpotensi');

  return {
    id: `bmkg-${timeMs}-${idx}`,
    source: 'BMKG',
    magnitude: Number(mag.toFixed(1)),
    depthKm: parseDepthKm(rec?.Kedalaman),
    region: rec?.Wilayah || 'Indonesia',
    lat: coords.lat,
    lon: coords.lon,
    timeIso,
    timeMs,
    tsunamiWarning,
    tsunamiNote: potensi || undefined,
    feltNote: typeof rec?.Dirasakan === 'string' && rec.Dirasakan !== '-' ? rec.Dirasakan : undefined,
    url: 'https://warning.bmkg.go.id/',
  };
}

export async function GET() {
  const bmkgEvents: EarthquakeEvent[] = [];
  const usgsEvents: EarthquakeEvent[] = [];

  const [autoRes, recentRes, usgsRes] = await Promise.all([
    fetch('https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json', {
      next: { revalidate: 120 },
      headers: { 'User-Agent': 'WeatherAether/2.0' },
    }).catch(() => null),
    fetch('https://data.bmkg.go.id/DataMKG/TEWS/gempaterkini.json', {
      next: { revalidate: 120 },
      headers: { 'User-Agent': 'WeatherAether/2.0' },
    }).catch(() => null),
    fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson', {
      next: { revalidate: 120 },
      headers: { 'User-Agent': 'WeatherAether/2.0' },
    }).catch(() => null),
  ]);

  if (autoRes?.ok) {
    try {
      const json = await autoRes.json();
      const parsed = parseBmkgRecord(json?.Infogempa?.gempa, 0);
      if (parsed) bmkgEvents.push(parsed);
    } catch {}
  }

  if (recentRes?.ok) {
    try {
      const json = await recentRes.json();
      const arr = json?.Infogempa?.gempa;
      if (Array.isArray(arr)) {
        arr.slice(0, 12).forEach((rec, i) => {
          const parsed = parseBmkgRecord(rec, i + 1);
          if (parsed) bmkgEvents.push(parsed);
        });
      }
    } catch {}
  }

  if (usgsRes?.ok) {
    try {
      const json = await usgsRes.json();
      const features = Array.isArray(json?.features) ? json.features : [];
      features.slice(0, 20).forEach((f: any) => {
        const props = f?.properties || {};
        const coords = f?.geometry?.coordinates;
        if (!Array.isArray(coords) || coords.length < 2) return;
        const mag = Number(props.mag);
        if (!Number.isFinite(mag)) return;
        const timeMs = Number(props.time) || Date.now();

        usgsEvents.push({
          id: `usgs-${f.id || timeMs}`,
          source: 'USGS',
          magnitude: Number(mag.toFixed(1)),
          depthKm: Math.max(1, Math.round(Number(coords[2] ?? 10))),
          region: props.place || 'Global Seismic Event',
          lat: Number(coords[1]),
          lon: Number(coords[0]),
          timeIso: new Date(timeMs).toISOString(),
          timeMs,
          tsunamiWarning: Boolean(props.tsunami),
          url: props.url || 'https://earthquake.usgs.gov/',
        });
      });
    } catch {}
  }

  // Deduplicate overlapping BMKG / USGS events (preferring BMKG detail for Indonesian events)
  const merged: EarthquakeEvent[] = [];
  const isNearDuplicate = (a: EarthquakeEvent, b: EarthquakeEvent) =>
    Math.abs(a.timeMs - b.timeMs) < 180_000 &&
    Math.abs(a.lat - b.lat) < 0.7 &&
    Math.abs(a.lon - b.lon) < 0.7;

  for (const ev of [...bmkgEvents, ...usgsEvents]) {
    if (!merged.some((existing) => isNearDuplicate(existing, ev))) {
      merged.push(ev);
    }
  }

  merged.sort((a, b) => b.timeMs - a.timeMs);

  return NextResponse.json(
    {
      events: merged.slice(0, 20),
      sources: {
        bmkgCount: bmkgEvents.length,
        usgsCount: usgsEvents.length,
      },
      fetchedAt: Date.now(),
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
      },
    }
  );
}
