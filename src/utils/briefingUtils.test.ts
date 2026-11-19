import { describe, expect, it } from 'vitest';
import type { CurrentWeatherResponse, ForecastItem } from '@/types/weather';
import {
  buildDailyWeatherBriefing,
  buildTelemetryCsv,
  buildTelemetryJson,
} from './briefingUtils';

const mockCurrent = {
  id: 1642911,
  name: 'Jakarta, ID',
  dt: 1_795_000_000,
  timezone: 25200,
  coord: { lat: -6.2088, lon: 106.8456 },
  sys: { country: 'ID', sunrise: 1_794_980_000, sunset: 1_795_024_000 },
  main: {
    temp: 32,
    feels_like: 37,
    temp_min: 30,
    temp_max: 34,
    pressure: 1009,
    humidity: 68,
  },
  wind: { speed: 4.5, deg: 180 },
  clouds: { all: 40 },
  visibility: 10000,
  weather: [{ id: 802, main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
} as CurrentWeatherResponse;

const mockHourly: ForecastItem[] = [
  {
    dt: 1_795_003_600,
    main: { temp: 34, feels_like: 39, temp_min: 34, temp_max: 34, pressure: 1008, humidity: 64 },
    weather: [{ id: 801, main: 'Clouds', description: 'few clouds', icon: '02d' }],
    clouds: { all: 25 },
    wind: { speed: 5, deg: 170 },
    visibility: 10000,
    pop: 0.2,
    sys: { pod: 'd' },
    dt_txt: '2026-11-19 12:00:00',
  },
  {
    dt: 1_795_007_200,
    main: { temp: 29, feels_like: 33, temp_min: 29, temp_max: 29, pressure: 1007, humidity: 82 },
    weather: [{ id: 500, main: 'Rain', description: 'light rain', icon: '10d' }],
    clouds: { all: 85 },
    wind: { speed: 6, deg: 190 },
    visibility: 8000,
    pop: 0.75,
    sys: { pod: 'd' },
    dt_txt: '2026-11-19 13:00:00',
  },
];

describe('daily weather briefing & telemetry export', () => {
  it('computes peak temp and rain timing in natural language', () => {
    const resId = buildDailyWeatherBriefing(mockCurrent, mockHourly, 'metric', 'id');
    expect(resId.peakTemp).toBe(34);
    expect(resId.minTemp).toBe(29);
    expect(resId.maxRainPop).toBe(75);
    expect(resId.firstRainTimeLabel).not.toBeNull();
    expect(resId.summary).toContain('34°C');
    expect(resId.summary).toContain('75%');

    const resJa = buildDailyWeatherBriefing(mockCurrent, mockHourly, 'metric', 'ja');
    expect(resJa.summary).toContain('34°C');
  });

  it('escapes commas cleanly in exported CSV datasets', () => {
    const csv = buildTelemetryCsv(mockCurrent, mockHourly, 'metric');
    const lines = csv.split('\n');
    expect(lines.length).toBe(4); // header + current + 2 hourly
    expect(lines[1]).toContain('"Jakarta, ID"');
    expect(lines[0]).toContain('Temp_C');
  });

  it('produces valid JSON bundle metadata', () => {
    const json = buildTelemetryJson({
      current: mockCurrent,
      hourlyItems: mockHourly,
      forecast: null,
      airPollution: null,
      nowcast: null,
      ensemble: null,
      healthTelemetry: null,
      unit: 'metric',
    });
    const parsed = JSON.parse(json);
    expect(parsed.station.name).toBe('Jakarta, ID');
    expect(parsed.hourly24h).toHaveLength(2);
    expect(parsed.unit).toBe('metric');
  });
});
