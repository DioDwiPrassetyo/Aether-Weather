import { NextRequest, NextResponse } from 'next/server';
import { validateTileParams } from '@/utils/stationApiUtils';

function getServerTileKey(): string {
  return (
    process.env.OPENWEATHER_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_OPENWEATHER_MAP_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY?.trim() ||
    ''
  );
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ layer: string; z: string; x: string; y: string }> }
) {
  const apiKey = getServerTileKey();
  if (!apiKey) {
    return new NextResponse('Weather tile service unconfigured', { status: 503 });
  }

  const raw = await context.params;
  const valid = validateTileParams(raw.layer, raw.z, raw.x, raw.y);
  if (!valid) {
    return new NextResponse('Invalid tile parameters', { status: 400 });
  }

  const upstreamUrl = `https://tile.openweathermap.org/map/${valid.layer}/${valid.z}/${valid.x}/${valid.y}.png?appid=${apiKey}`;

  try {
    const res = await fetch(upstreamUrl, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      return new NextResponse('Tile upstream unavailable', { status: res.status });
    }

    const buffer = await res.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': res.headers.get('content-type') || 'image/png',
        'Cache-Control': 'public, max-age=600, s-maxage=900, stale-while-revalidate=1800',
      },
    });
  } catch {
    return new NextResponse('Failed to fetch weather tile', { status: 502 });
  }
}
