import { describe, expect, it, vi, afterEach } from 'vitest';
import { fetchDaily7DayForecast } from './extendedWeatherApi';

describe('fetchDaily7DayForecast', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('parses Open-Meteo 7-day daily payload with UV, rainfall, wind, and sun times', async () => {
    const mockJson = {
      daily: {
        time: ['2026-12-30', '2026-12-31'],
        weather_code: [3, 61],
        temperature_2m_min: [24.2, 23.6],
        temperature_2m_max: [31.8, 29.4],
        precipitation_probability_max: [45, 80],
        precipitation_sum: [1.46, 12.64],
        uv_index_max: [9.36, 6.12],
        wind_speed_10m_max: [18.4, 24.7],
        sunrise: ['2026-12-30T05:42', '2026-12-31T05:43'],
        sunset: ['2026-12-30T18:10', '2026-12-31T18:11'],
      },
    };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockJson,
      })
    );

    const result = await fetchDaily7DayForecast(-6.2, 106.8, 'metric');
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      dateStr: '2026-12-30',
      weatherId: 804,
      description: 'overcast clouds',
      tempMin: 24,
      tempMax: 32,
      pop: 45,
      precipMm: 1.5,
      uvMax: 9.4,
      windMax: 18,
      sunrise: '05:42',
      sunset: '18:10',
    });
    expect(result[1].precipMm).toBe(12.6);
    expect(result[1].sunrise).toBe('05:43');
  });

  it('returns empty array gracefully when upstream fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
      })
    );

    const result = await fetchDaily7DayForecast(-6.2, 106.8, 'metric');
    expect(result).toEqual([]);
  });
});
