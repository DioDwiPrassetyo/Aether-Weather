import { NextRequest, NextResponse } from 'next/server';

const BASE_URL =
  process.env.OPENWEATHER_BASE_URL?.trim() ||
  process.env.NEXT_PUBLIC_OPENWEATHER_BASE_URL?.trim() ||
  'https://api.openweathermap.org/data/2.5';

const GEO_URL =
  process.env.OPENWEATHER_GEO_URL?.trim() ||
  process.env.NEXT_PUBLIC_OPENWEATHER_GEO_URL?.trim() ||
  'https://api.openweathermap.org/geo/1.0';

function getServerApiKey(): string {
  return (
    process.env.OPENWEATHER_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY?.trim() ||
    ''
  );
}

function parseFiniteCoord(raw: string | null, min: number, max: number): number | null {
  if (!raw) return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return Number(num.toFixed(4));
}

export async function GET(request: NextRequest) {
  const apiKey = getServerApiKey();
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Server missing OPENWEATHER_API_KEY configuration.' },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'current';
  const unit = searchParams.get('unit') === 'imperial' ? 'imperial' : 'metric';

  let upstreamUrl = '';
  let revalidateSec = 300;
  let cacheHeader = 'public, s-maxage=300, stale-while-revalidate=600';

  if (type === 'current') {
    const city = searchParams.get('city')?.trim();
    const lat = parseFiniteCoord(searchParams.get('lat'), -90, 90);
    const lon = parseFiniteCoord(searchParams.get('lon'), -180, 180);

    if (city && city.length <= 120) {
      upstreamUrl = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=${unit}`;
    } else if (lat !== null && lon !== null) {
      upstreamUrl = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`;
    } else {
      return NextResponse.json({ error: 'Invalid location parameter.' }, { status: 400 });
    }
  } else if (type === 'forecast') {
    const lat = parseFiniteCoord(searchParams.get('lat'), -90, 90);
    const lon = parseFiniteCoord(searchParams.get('lon'), -180, 180);
    if (lat === null || lon === null) {
      return NextResponse.json({ error: 'Invalid forecast coordinates.' }, { status: 400 });
    }
    upstreamUrl = `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`;
  } else if (type === 'pollution') {
    const lat = parseFiniteCoord(searchParams.get('lat'), -90, 90);
    const lon = parseFiniteCoord(searchParams.get('lon'), -180, 180);
    if (lat === null || lon === null) {
      return NextResponse.json({ error: 'Invalid air pollution coordinates.' }, { status: 400 });
    }
    upstreamUrl = `${BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;
  } else if (type === 'geocode') {
    const q = searchParams.get('q')?.trim() || '';
    if (q.length < 2 || q.length > 120) {
      return NextResponse.json([], { status: 200 });
    }
    upstreamUrl = `${GEO_URL}/direct?q=${encodeURIComponent(q)}&limit=5&appid=${apiKey}`;
    revalidateSec = 86400;
    cacheHeader = 'public, s-maxage=86400, stale-while-revalidate=86400';
  } else {
    return NextResponse.json({ error: 'Unsupported weather proxy type.' }, { status: 400 });
  }

  try {
    const res = await fetch(upstreamUrl, { next: { revalidate: revalidateSec } });
    if (!res.ok) {
      return NextResponse.json(
        { error: res.status === 404 ? 'Location not found.' : `Weather upstream error (${res.status}).` },
        { status: res.status }
      );
    }
    const payload = await res.json();
    return NextResponse.json(payload, {
      status: 200,
      headers: {
        'Cache-Control': cacheHeader,
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to reach weather telemetry upstream.' },
      { status: 502 }
    );
  }
}
