import { NextResponse } from 'next/server';
import { parseNoaaKpResponse, SpaceWeatherPayload } from '@/utils/stationApiUtils';

export async function GET() {
  try {
    const res = await fetch(
      'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
      {
        next: { revalidate: 900 },
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      throw new Error(`NOAA SWPC HTTP ${res.status}`);
    }

    const json: unknown = await res.json();
    const parsed = parseNoaaKpResponse(json);

    if (parsed) {
      return NextResponse.json(parsed, {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
        },
      });
    }
  } catch {
    // Fall through to baseline model response
  }

  const fallback: SpaceWeatherPayload = {
    kpIndex: 2.0,
    stormScale: 'G0',
    observedAt: null,
    source: 'Model',
    isLive: false,
  };

  return NextResponse.json(fallback, {
    status: 200,
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
