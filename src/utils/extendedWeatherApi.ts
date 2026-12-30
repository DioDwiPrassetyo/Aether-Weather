import { FavoriteLocation, UnitType } from '../types/weather';
import { wmoCodeToCondition } from './weatherUtils';

/* ==========================================================================
   1. 15-MINUTE RAIN NOWCAST (OPEN-METEO MINUTELY_15)
   ========================================================================== */

export type RainIntensityLevel = 'dry' | 'drizzle' | 'light' | 'moderate' | 'heavy';

export interface MinutelyRainSlice {
  dt: number;
  timeLabel: string;
  mmPerHour: number;
  weatherCode: number;
  level: RainIntensityLevel;
}

export interface MinutelyNowcastResult {
  slices: MinutelyRainSlice[];
  maxMmPerHour: number;
  status: 'dry_all' | 'starts_in' | 'ongoing_ends_in' | 'ongoing_all';
  minutesUntilChange: number | null;
  changeTimeLabel: string | null;
  peakTimeLabel: string | null;
  fetchedAt: number;
}

function classifyRainIntensity(mmPerHour: number): RainIntensityLevel {
  if (mmPerHour < 0.15) return 'dry';
  if (mmPerHour < 1.0) return 'drizzle';
  if (mmPerHour < 3.5) return 'light';
  if (mmPerHour < 10.0) return 'moderate';
  return 'heavy';
}

function formatCityHHMM(epochSec: number, timezoneOffsetSec: number): string {
  const d = new Date((epochSec + timezoneOffsetSec) * 1000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

export async function fetchMinutelyPrecipitation(
  lat: number,
  lon: number,
  timezoneOffsetSec: number,
  signal?: AbortSignal
): Promise<MinutelyNowcastResult | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&minutely_15=precipitation,weather_code&forecast_minutely_15=10&timezone=GMT`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const data = await res.json();
    const m15 = data?.minutely_15;
    if (!m15 || !Array.isArray(m15.time) || m15.time.length === 0) return null;

    const slices: MinutelyRainSlice[] = [];
    const limit = Math.min(8, m15.time.length); // 8 x 15m = 2 hours
    let maxMm = 0;
    let peakTimeLabel: string | null = null;

    for (let i = 0; i < limit; i++) {
      const dt = Math.floor(new Date(`${m15.time[i]}Z`).getTime() / 1000);
      // Open-Meteo minutely_15 precipitation is mm in that 15-min interval; multiply by 4 for mm/h rate
      const mm15 = Number(m15.precipitation?.[i] ?? 0);
      const mmPerHour = Number((mm15 * 4).toFixed(2));
      const weatherCode = Number(m15.weather_code?.[i] ?? 0);
      const timeLabel = formatCityHHMM(dt, timezoneOffsetSec);

      if (mmPerHour > maxMm) {
        maxMm = mmPerHour;
        peakTimeLabel = timeLabel;
      }

      slices.push({
        dt,
        timeLabel,
        mmPerHour,
        weatherCode,
        level: classifyRainIntensity(mmPerHour),
      });
    }

    const wetFlags = slices.map((s) => s.mmPerHour >= 0.15);
    const firstWetIdx = wetFlags.findIndex(Boolean);
    const currentlyWet = wetFlags[0] ?? false;

    let status: MinutelyNowcastResult['status'] = 'dry_all';
    let minutesUntilChange: number | null = null;
    let changeTimeLabel: string | null = null;

    if (firstWetIdx === -1) {
      status = 'dry_all';
    } else if (!currentlyWet) {
      status = 'starts_in';
      minutesUntilChange = firstWetIdx * 15;
      changeTimeLabel = slices[firstWetIdx].timeLabel;
    } else {
      const firstDryAfter = wetFlags.findIndex((isWet, idx) => idx > 0 && !isWet);
      if (firstDryAfter === -1) {
        status = 'ongoing_all';
      } else {
        status = 'ongoing_ends_in';
        minutesUntilChange = firstDryAfter * 15;
        changeTimeLabel = slices[firstDryAfter].timeLabel;
      }
    }

    return {
      slices,
      maxMmPerHour: maxMm,
      status,
      minutesUntilChange,
      changeTimeLabel,
      peakTimeLabel,
      fetchedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

/* ==========================================================================
   2. MULTI-MODEL ENSEMBLE FORECAST (ECMWF, GFS, ICON, JMA)
   ========================================================================== */

export interface EnsembleModelSeries {
  id: 'ecmwf' | 'gfs' | 'icon' | 'jma';
  name: string;
  agency: string;
  color: string;
  temps: (number | null)[];
  rainMm: (number | null)[];
  avgTemp: number;
  maxTemp: number;
  minTemp: number;
  willRain: boolean;
  totalRainMm: number;
}

export interface EnsembleForecastResult {
  hours: string[];
  models: EnsembleModelSeries[];
  confidenceScore: number; // 0-100
  avgSpread: number; // avg temp spread in selected unit
  maxSpread: number;
  rainConsensusCount: number;
  totalModels: number;
  fetchedAt: number;
}

const MODEL_META: {
  id: EnsembleModelSeries['id'];
  apiKey: string;
  name: string;
  agency: string;
  color: string;
}[] = [
  { id: 'ecmwf', apiKey: 'ecmwf_ifs025', name: 'ECMWF IFS', agency: 'Europe', color: '#38bdf8' },
  { id: 'gfs', apiKey: 'gfs_seamless', name: 'NOAA GFS', agency: 'USA', color: '#f59e0b' },
  { id: 'icon', apiKey: 'icon_seamless', name: 'DWD ICON', agency: 'Germany', color: '#a78bfa' },
  { id: 'jma', apiKey: 'jma_seamless', name: 'JMA GSM', agency: 'Japan', color: '#34d399' },
];

export async function fetchEnsembleForecast(
  lat: number,
  lon: number,
  unit: UnitType,
  timezoneOffsetSec: number,
  signal?: AbortSignal
): Promise<EnsembleForecastResult | null> {
  try {
    const tempUnit = unit === 'imperial' ? 'fahrenheit' : 'celsius';
    const modelsParam = MODEL_META.map((m) => m.apiKey).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation&models=${modelsParam}&forecast_hours=24&timezone=GMT&temperature_unit=${tempUnit}`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const data = await res.json();
    const hourly = data?.hourly;
    if (!hourly || !Array.isArray(hourly.time) || hourly.time.length < 6) return null;

    const count = Math.min(24, hourly.time.length);
    const hours: string[] = [];
    for (let i = 0; i < count; i++) {
      const dt = Math.floor(new Date(`${hourly.time[i]}Z`).getTime() / 1000);
      hours.push(formatCityHHMM(dt, timezoneOffsetSec));
    }

    const models: EnsembleModelSeries[] = [];
    for (const meta of MODEL_META) {
      const rawTemps: unknown[] | undefined = hourly[`temperature_2m_${meta.apiKey}`];
      const rawRain: unknown[] | undefined = hourly[`precipitation_${meta.apiKey}`];
      if (!Array.isArray(rawTemps)) continue;

      const temps: (number | null)[] = [];
      const rainMm: (number | null)[] = [];
      const validTemps: number[] = [];
      let totalRain = 0;

      for (let i = 0; i < count; i++) {
        const tv = rawTemps[i];
        const rv = Array.isArray(rawRain) ? rawRain[i] : 0;
        const parsedT = typeof tv === 'number' && Number.isFinite(tv) ? Number(tv.toFixed(1)) : null;
        const parsedR = typeof rv === 'number' && Number.isFinite(rv) ? Number(rv.toFixed(2)) : 0;
        temps.push(parsedT);
        rainMm.push(parsedR);
        if (parsedT !== null) validTemps.push(parsedT);
        totalRain += parsedR;
      }

      if (validTemps.length < 6) continue;
      const sum = validTemps.reduce((a, b) => a + b, 0);
      models.push({
        id: meta.id,
        name: meta.name,
        agency: meta.agency,
        color: meta.color,
        temps,
        rainMm,
        avgTemp: Number((sum / validTemps.length).toFixed(1)),
        maxTemp: Math.max(...validTemps),
        minTemp: Math.min(...validTemps),
        willRain: totalRain >= 0.4,
        totalRainMm: Number(totalRain.toFixed(1)),
      });
    }

    if (models.length === 0) return null;

    // Calculate hourly temperature spread across active models
    let spreadSum = 0;
    let spreadHours = 0;
    let maxSpread = 0;

    for (let i = 0; i < count; i++) {
      const vals = models
        .map((m) => m.temps[i])
        .filter((v): v is number => v !== null);
      if (vals.length >= 2) {
        const spread = Math.max(...vals) - Math.min(...vals);
        spreadSum += spread;
        spreadHours++;
        if (spread > maxSpread) maxSpread = spread;
      }
    }

    const avgSpread = spreadHours > 0 ? Number((spreadSum / spreadHours).toFixed(1)) : 0;
    const avgSpreadC = unit === 'imperial' ? avgSpread * (5 / 9) : avgSpread;

    const rainYes = models.filter((m) => m.willRain).length;
    const rainMajority = Math.max(rainYes, models.length - rainYes);
    const rainAgreementRatio = rainMajority / models.length;

    // Confidence formula: starts at 98, penalizes temp divergence & rain disagreement
    const tempPenalty = Math.min(34, avgSpreadC * 8.5);
    const rainPenalty = (1 - rainAgreementRatio) * 26;
    const confidenceScore = Math.max(42, Math.min(99, Math.round(98 - tempPenalty - rainPenalty)));

    return {
      hours,
      models,
      confidenceScore,
      avgSpread,
      maxSpread: Number(maxSpread.toFixed(1)),
      rainConsensusCount: rainYes,
      totalModels: models.length,
      fetchedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

/* ==========================================================================
   3. ACTUAL UV INDEX, SOLAR RADIATION, POLLEN, BAROMETRIC MIGRAINE & WBGT
   ========================================================================== */

export interface HealthUvTelemetry {
  uvIndex: number;
  uvPeakToday: number;
  uvPeakTimeLabel: string;
  solarRadiationWm2: number;
  pollen: {
    tree: number;
    grass: number;
    weed: number;
    total: number;
    dustUgM3: number;
    level: 'low' | 'moderate' | 'high' | 'very_high';
    hasRegionalPollenData: boolean;
  };
  barometric: {
    currentHpa: number;
    delta6hHpa: number;
    migraineRisk: 'low' | 'moderate' | 'high';
  };
  wbgt: {
    valueC: number;
    level: 'safe' | 'caution' | 'extreme_caution' | 'danger';
  };
  fetchedAt: number;
}

export async function fetchHealthAndUvTelemetry(
  lat: number,
  lon: number,
  timezoneOffsetSec: number,
  currentTempC: number,
  currentHumidity: number,
  currentWindMs: number,
  currentPressureHpa: number,
  signal?: AbortSignal
): Promise<HealthUvTelemetry | null> {
  try {
    const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=uv_index,direct_radiation,surface_pressure&hourly=uv_index,surface_pressure&forecast_hours=14&timezone=GMT`;
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen,dust,uv_index`;

    const [wxRes, aqRes] = await Promise.all([
      fetch(wxUrl, { signal }).catch(() => null),
      fetch(aqUrl, { signal }).catch(() => null),
    ]);

    const wxData = wxRes?.ok ? await wxRes.json() : null;
    const aqData = aqRes?.ok ? await aqRes.json() : null;

    const liveUv = Number(
      wxData?.current?.uv_index ?? aqData?.current?.uv_index ?? 0
    );
    const solarRadiationWm2 = Math.max(
      0,
      Math.round(Number(wxData?.current?.direct_radiation ?? 0))
    );

    let uvPeakToday = liveUv;
    let uvPeakTimeLabel = '--:--';
    const hourlyUv: number[] = Array.isArray(wxData?.hourly?.uv_index)
      ? wxData.hourly.uv_index
      : [];
    const hourlyTime: string[] = Array.isArray(wxData?.hourly?.time)
      ? wxData.hourly.time
      : [];

    hourlyUv.forEach((val, idx) => {
      if (typeof val === 'number' && val >= uvPeakToday) {
        uvPeakToday = val;
        if (hourlyTime[idx]) {
          const dt = Math.floor(new Date(`${hourlyTime[idx]}Z`).getTime() / 1000);
          uvPeakTimeLabel = formatCityHHMM(dt, timezoneOffsetSec);
        }
      }
    });

    // Barometric 6h delta for migraine / joint sensitivity
    const hourlyPress: number[] = Array.isArray(wxData?.hourly?.surface_pressure)
      ? wxData.hourly.surface_pressure
      : [];
    const basePress = Number(wxData?.current?.surface_pressure ?? currentPressureHpa ?? 1013);
    const future6hPress =
      hourlyPress.length > 6 && typeof hourlyPress[6] === 'number'
        ? hourlyPress[6]
        : basePress;
    const delta6hHpa = Number((future6hPress - basePress).toFixed(1));
    const absDelta = Math.abs(delta6hHpa);
    const migraineRisk: HealthUvTelemetry['barometric']['migraineRisk'] =
      absDelta >= 5.0 || delta6hHpa <= -4.0
        ? 'high'
        : absDelta >= 2.5
        ? 'moderate'
        : 'low';

    // Pollen & Aero-allergen telemetry
    const aqCurr = aqData?.current || {};
    const alder = typeof aqCurr.alder_pollen === 'number' ? aqCurr.alder_pollen : null;
    const birch = typeof aqCurr.birch_pollen === 'number' ? aqCurr.birch_pollen : null;
    const olive = typeof aqCurr.olive_pollen === 'number' ? aqCurr.olive_pollen : null;
    const grass = typeof aqCurr.grass_pollen === 'number' ? aqCurr.grass_pollen : null;
    const mugwort = typeof aqCurr.mugwort_pollen === 'number' ? aqCurr.mugwort_pollen : null;
    const ragweed = typeof aqCurr.ragweed_pollen === 'number' ? aqCurr.ragweed_pollen : null;
    const dustUgM3 = Math.max(0, Math.round(Number(aqCurr.dust ?? 0)));

    const hasRegionalPollenData =
      alder !== null || birch !== null || grass !== null || ragweed !== null;

    const tree = Math.round((alder ?? 0) + (birch ?? 0) + (olive ?? 0));
    const grassVal = Math.round(grass ?? 0);
    const weed = Math.round((mugwort ?? 0) + (ragweed ?? 0));
    const totalPollen = tree + grassVal + weed;

    let pollenLevel: HealthUvTelemetry['pollen']['level'] = 'low';
    if (hasRegionalPollenData) {
      if (totalPollen >= 120 || dustUgM3 >= 120) pollenLevel = 'very_high';
      else if (totalPollen >= 50 || dustUgM3 >= 60) pollenLevel = 'high';
      else if (totalPollen >= 15 || dustUgM3 >= 25) pollenLevel = 'moderate';
    } else {
      // Fallback to atmospheric dust + humidity aero-allergen risk outside Europe
      if (dustUgM3 >= 100) pollenLevel = 'very_high';
      else if (dustUgM3 >= 50) pollenLevel = 'high';
      else if (dustUgM3 >= 20 || currentHumidity >= 82) pollenLevel = 'moderate';
    }

    // Wet-Bulb Globe Temperature (WBGT) approximation for outdoor sports/work
    // Stull wet-bulb formula + solar & wind globe offset
    const T = currentTempC;
    const RH = Math.max(5, Math.min(100, currentHumidity));
    const Tw =
      T * Math.atan(0.151977 * Math.sqrt(RH + 8.313659)) +
      Math.atan(T + RH) -
      Math.atan(RH - 1.676331) +
      0.00391838 * Math.pow(RH, 1.5) * Math.atan(0.023101 * RH) -
      4.686035;
    const windCooling = Math.min(2.2, Math.sqrt(Math.max(0.5, currentWindMs)) * 0.6);
    const solarHeating = Math.min(5.5, (solarRadiationWm2 / 1000) * 5.2);
    const Tg = T + solarHeating - windCooling;
    const wbgtC = Number((0.7 * Tw + 0.2 * Tg + 0.1 * T).toFixed(1));

    const wbgtLevel: HealthUvTelemetry['wbgt']['level'] =
      wbgtC >= 31.0
        ? 'danger'
        : wbgtC >= 28.0
        ? 'extreme_caution'
        : wbgtC >= 24.5
        ? 'caution'
        : 'safe';

    return {
      uvIndex: Number(liveUv.toFixed(1)),
      uvPeakToday: Number(uvPeakToday.toFixed(1)),
      uvPeakTimeLabel,
      solarRadiationWm2,
      pollen: {
        tree,
        grass: grassVal,
        weed,
        total: totalPollen,
        dustUgM3,
        level: pollenLevel,
        hasRegionalPollenData,
      },
      barometric: {
        currentHpa: Math.round(basePress),
        delta6hHpa,
        migraineRisk,
      },
      wbgt: {
        valueC: wbgtC,
        level: wbgtLevel,
      },
      fetchedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

/* ==========================================================================
   4. ROUTE WEATHER PLANNER (A -> B ALONG DRIVING ROUTE)
   ========================================================================== */

export interface RouteWaypointWeather {
  index: number;
  label: string;
  kmFromStart: number;
  etaLabel: string;
  etaEpoch: number;
  lat: number;
  lon: number;
  temp: number;
  pop: number; // 0-100
  rainMm: number;
  windKmh: number;
  weatherId: number;
  weatherDescription: string;
  isNight: boolean;
  hazard: 'clear' | 'caution' | 'severe';
}

export interface RouteWeatherResult {
  originName: string;
  destName: string;
  distanceKm: number;
  durationMinutes: number;
  isRoadRouted: boolean;
  waypoints: RouteWaypointWeather[];
  verdict: 'optimal' | 'caution' | 'hazard';
  maxRainPop: number;
  maxWindKmh: number;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function geocodeCityOpenMeteo(
  name: string,
  signal?: AbortSignal
): Promise<{ name: string; country: string; lat: number; lon: number } | null> {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name.trim())}&count=1&format=json`,
    { signal }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const hit = data?.results?.[0];
  if (!hit) return null;
  return {
    name: hit.name,
    country: hit.country_code || '',
    lat: hit.latitude,
    lon: hit.longitude,
  };
}

export async function fetchRouteWeather(
  originInput: { name: string; lat?: number; lon?: number },
  destQuery: string,
  departOffsetHours: number,
  unit: UnitType,
  timezoneOffsetSec: number,
  signal?: AbortSignal
): Promise<RouteWeatherResult> {
  const originGeo =
    originInput.lat !== undefined && originInput.lon !== undefined
      ? { name: originInput.name, country: '', lat: originInput.lat, lon: originInput.lon }
      : await geocodeCityOpenMeteo(originInput.name, signal);

  if (!originGeo) {
    throw new Error(`Origin "${originInput.name}" not found.`);
  }

  const destGeo = await geocodeCityOpenMeteo(destQuery, signal);
  if (!destGeo) {
    throw new Error(`Destination "${destQuery}" not found.`);
  }

  // Try OSRM public driving route for real highway geometry
  let coords: [number, number][] = [];
  let distanceKm = 0;
  let durationSec = 0;
  let isRoadRouted = false;

  try {
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${originGeo.lon},${originGeo.lat};${destGeo.lon},${destGeo.lat}?overview=simplified&geometries=geojson`;
    const osrmRes = await fetch(osrmUrl, { signal });
    if (osrmRes.ok) {
      const osrmData = await osrmRes.json();
      const route = osrmData?.routes?.[0];
      if (route?.geometry?.coordinates?.length >= 2) {
        coords = route.geometry.coordinates; // [lon, lat]
        distanceKm = Math.round(route.distance / 1000);
        durationSec = Math.round(route.duration);
        isRoadRouted = true;
      }
    }
  } catch {
    // Graceful fallback to direct path interpolation
  }

  if (coords.length < 2) {
    distanceKm = Math.max(5, Math.round(haversineKm(originGeo.lat, originGeo.lon, destGeo.lat, destGeo.lon)));
    durationSec = Math.round((distanceKm / 65) * 3600);
    coords = [
      [originGeo.lon, originGeo.lat],
      [destGeo.lon, destGeo.lat],
    ];
  }

  // Sample 6 evenly spaced points along the polyline
  const sampleCount = 6;
  const sampledPoints: { lat: number; lon: number; fraction: number; km: number }[] = [];

  for (let s = 0; s < sampleCount; s++) {
    const frac = s / (sampleCount - 1);
    const idxFloat = frac * (coords.length - 1);
    const low = Math.floor(idxFloat);
    const high = Math.min(coords.length - 1, Math.ceil(idxFloat));
    const t = idxFloat - low;
    const lon = coords[low][0] + (coords[high][0] - coords[low][0]) * t;
    const lat = coords[low][1] + (coords[high][1] - coords[low][1]) * t;
    sampledPoints.push({
      lat: Number(lat.toFixed(4)),
      lon: Number(lon.toFixed(4)),
      fraction: frac,
      km: Math.round(distanceKm * frac),
    });
  }

  const departEpoch = Math.floor(Date.now() / 1000) + departOffsetHours * 3600;
  const maxHoursAhead = Math.min(
    72,
    Math.max(12, Math.ceil(departOffsetHours + durationSec / 3600) + 4)
  );
  const tempUnit = unit === 'imperial' ? 'fahrenheit' : 'celsius';

  // Batch fetch Open-Meteo hourly forecast for all 6 coordinates in one single call!
  const lats = sampledPoints.map((p) => p.lat).join(',');
  const lons = sampledPoints.map((p) => p.lon).join(',');
  const batchUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m&forecast_hours=${maxHoursAhead}&timezone=GMT&temperature_unit=${tempUnit}&wind_speed_unit=kmh`;

  const wxRes = await fetch(batchUrl, { signal });
  if (!wxRes.ok) {
    throw new Error('Failed to load route telemetry.');
  }
  const wxPayload = await wxRes.json();
  const wxArray = Array.isArray(wxPayload) ? wxPayload : [wxPayload];

  const waypoints: RouteWaypointWeather[] = sampledPoints.map((pt, idx) => {
    const etaEpoch = Math.round(departEpoch + pt.fraction * durationSec);
    const etaLabel = formatCityHHMM(etaEpoch, timezoneOffsetSec);
    const cityHour = new Date((etaEpoch + timezoneOffsetSec) * 1000).getUTCHours();
    const isNight = cityHour < 6 || cityHour >= 18;

    const site = wxArray[idx] || wxArray[0];
    const hourly = site?.hourly || {};
    const times: string[] = Array.isArray(hourly.time) ? hourly.time : [];

    // Find closest hourly slot to etaEpoch
    let bestSlot = 0;
    let bestDiff = Infinity;
    for (let h = 0; h < times.length; h++) {
      const slotEpoch = Math.floor(new Date(`${times[h]}Z`).getTime() / 1000);
      const diff = Math.abs(slotEpoch - etaEpoch);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestSlot = h;
      }
    }

    const temp = Math.round(Number(hourly.temperature_2m?.[bestSlot] ?? 26));
    const pop = Math.round(Number(hourly.precipitation_probability?.[bestSlot] ?? 0));
    const rainMm = Number(Number(hourly.precipitation?.[bestSlot] ?? 0).toFixed(1));
    const windKmh = Math.round(Number(hourly.wind_speed_10m?.[bestSlot] ?? 10));
    const wmoCode = Number(hourly.weather_code?.[bestSlot] ?? 0);
    const cond = wmoCodeToCondition(wmoCode, isNight);

    let hazard: RouteWaypointWeather['hazard'] = 'clear';
    if (cond.id >= 200 && cond.id < 300 || rainMm >= 4.0 || windKmh >= 45) {
      hazard = 'severe';
    } else if (pop >= 45 || rainMm >= 0.5 || cond.id === 741 || windKmh >= 30) {
      hazard = 'caution';
    }

    const label =
      idx === 0
        ? originGeo.name
        : idx === sampleCount - 1
        ? destGeo.name
        : `KM ${pt.km}`;

    return {
      index: idx,
      label,
      kmFromStart: pt.km,
      etaLabel,
      etaEpoch,
      lat: pt.lat,
      lon: pt.lon,
      temp,
      pop,
      rainMm,
      windKmh,
      weatherId: cond.id,
      weatherDescription: cond.description,
      isNight,
      hazard,
    };
  });

  const maxRainPop = Math.max(...waypoints.map((w) => w.pop), 0);
  const maxWindKmh = Math.max(...waypoints.map((w) => w.windKmh), 0);
  const hasSevere = waypoints.some((w) => w.hazard === 'severe');
  const hasCaution = waypoints.some((w) => w.hazard === 'caution');

  return {
    originName: originGeo.name,
    destName: destGeo.country ? `${destGeo.name}, ${destGeo.country}` : destGeo.name,
    distanceKm,
    durationMinutes: Math.max(10, Math.round(durationSec / 60)),
    isRoadRouted,
    waypoints,
    verdict: hasSevere ? 'hazard' : hasCaution ? 'caution' : 'optimal',
    maxRainPop,
    maxWindKmh,
  };
}

/* ==========================================================================
   5. LIVE MULTI-CITY WATCHLIST BATCH FETCHER
   ========================================================================== */

export interface WatchlistWeatherItem {
  city: string;
  country: string;
  lat: number;
  lon: number;
  temp: number;
  weatherId: number;
  description: string;
  isNight: boolean;
  localTime: string;
}

export async function fetchWatchlistWeather(
  locations: FavoriteLocation[],
  unit: UnitType,
  signal?: AbortSignal
): Promise<WatchlistWeatherItem[]> {
  const validLocations = (locations || []).filter(
    (l): l is FavoriteLocation & { lat: number; lon: number } =>
      typeof l.lat === 'number' && typeof l.lon === 'number'
  );
  if (validLocations.length === 0) return [];
  try {
    const tempUnit = unit === 'imperial' ? 'fahrenheit' : 'celsius';
    const lats = validLocations.map((l) => l.lat).join(',');
    const lons = validLocations.map((l) => l.lon).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,weather_code,is_day&timezone=auto&temperature_unit=${tempUnit}`;
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const payload = await res.json();
    const list = Array.isArray(payload) ? payload : [payload];

    return validLocations.map((loc, i) => {
      const entry = list[i] || list[0];
      const curr = entry?.current || {};
      const temp = Math.round(Number(curr.temperature_2m ?? 25));
      const isNight = curr.is_day === 0;
      const wmo = Number(curr.weather_code ?? 0);
      const cond = wmoCodeToCondition(wmo, isNight);
      const utcOffsetSec = Number(entry?.utc_offset_seconds ?? 0);
      const localTime = formatCityHHMM(Math.floor(Date.now() / 1000), utcOffsetSec);

      return {
        city: loc.city,
        country: loc.country,
        lat: loc.lat,
        lon: loc.lon,
        temp,
        weatherId: cond.id,
        description: cond.description,
        isNight,
        localTime,
      };
    });
  } catch {
    return [];
  }
}

/* ==========================================================================
   6. REAL 7-DAY DAILY FORECAST (OPEN-METEO DAILY TELEMETRY)
   ========================================================================== */

export interface Daily7DayItem {
  dateStr: string;
  weatherId: number;
  description: string;
  tempMin: number;
  tempMax: number;
  pop: number;
  precipMm: number;
  uvMax: number;
  windMax: number;
  sunrise: string;
  sunset: string;
}

export async function fetchDaily7DayForecast(
  lat: number,
  lon: number,
  unit: UnitType,
  signal?: AbortSignal
): Promise<Daily7DayItem[]> {
  try {
    const tempUnit = unit === 'imperial' ? 'fahrenheit' : 'celsius';
    const windUnit = unit === 'imperial' ? 'mph' : 'kmh';
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,uv_index_max,wind_speed_10m_max,sunrise,sunset&forecast_days=7&timezone=auto&temperature_unit=${tempUnit}&wind_speed_unit=${windUnit}`;
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const data = await res.json();
    const daily = data?.daily;
    if (!daily || !Array.isArray(daily.time) || daily.time.length === 0) return [];

    const extractClock = (iso?: string) => {
      if (!iso || typeof iso !== 'string') return '--:--';
      const idx = iso.indexOf('T');
      return idx >= 0 ? iso.slice(idx + 1, idx + 6) : '--:--';
    };

    return daily.time.slice(0, 7).map((dateStr: string, i: number) => {
      const code = Number(daily.weather_code?.[i] ?? 0);
      const cond = wmoCodeToCondition(code, false);
      return {
        dateStr,
        weatherId: cond.id,
        description: cond.description,
        tempMin: Math.round(Number(daily.temperature_2m_min?.[i] ?? 22)),
        tempMax: Math.round(Number(daily.temperature_2m_max?.[i] ?? 30)),
        pop: Math.round(Number(daily.precipitation_probability_max?.[i] ?? 0)),
        precipMm: Number(Number(daily.precipitation_sum?.[i] ?? 0).toFixed(1)),
        uvMax: Number(Number(daily.uv_index_max?.[i] ?? 0).toFixed(1)),
        windMax: Math.round(Number(daily.wind_speed_10m_max?.[i] ?? 0)),
        sunrise: extractClock(daily.sunrise?.[i]),
        sunset: extractClock(daily.sunset?.[i]),
      };
    });
  } catch {
    return [];
  }
}
