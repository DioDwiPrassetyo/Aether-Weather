import { describe, expect, it } from 'vitest';
import {
  kpToStormScale,
  parseNoaaKpResponse,
  validateTileParams,
} from './stationApiUtils';

describe('stationApiUtils', () => {
  it('maps Kp index values to NOAA geomagnetic storm scales', () => {
    expect(kpToStormScale(2.3)).toBe('G0');
    expect(kpToStormScale(5.0)).toBe('G1');
    expect(kpToStormScale(6.2)).toBe('G2');
    expect(kpToStormScale(7.4)).toBe('G3');
    expect(kpToStormScale(8.1)).toBe('G4');
    expect(kpToStormScale(9.0)).toBe('G5');
  });

  it('parses latest valid row from NOAA SWPC array-of-arrays payload', () => {
    const payload = [
      ['time_tag', 'Kp', 'a_running', 'station_count'],
      ['2026-12-30 00:00:00.000', '3.33', '18', '8'],
      ['2026-12-30 03:00:00.000', '5.33', '56', '8'],
    ];
    const parsed = parseNoaaKpResponse(payload);
    expect(parsed).toEqual({
      kpIndex: 5.3,
      stormScale: 'G1',
      observedAt: '2026-12-30 03:00:00.000',
      source: 'NOAA SWPC',
      isLive: true,
    });
  });

  it('parses latest valid object row and rejects invalid payloads', () => {
    const parsed = parseNoaaKpResponse([
      { time_tag: 'header' },
      { time_tag: '2026-12-30T03:00:00Z', Kp: 1.67 },
    ]);
    expect(parsed?.kpIndex).toBe(1.7);
    expect(parsed?.stormScale).toBe('G0');
    expect(parseNoaaKpResponse([])).toBeNull();
    expect(parseNoaaKpResponse(null)).toBeNull();
  });

  it('validates allowed map tile layers and z/x/y bounds strictly', () => {
    expect(validateTileParams('clouds_new', '5', '12', '15.png')).toEqual({
      layer: 'clouds_new',
      z: 5,
      x: 12,
      y: 15,
    });
    expect(validateTileParams('evil_layer', '5', '12', '15.png')).toBeNull();
    expect(validateTileParams('wind_new', '2', '4', '1.png')).toBeNull();
    expect(validateTileParams('temp_new', '20', '1', '1.png')).toBeNull();
    expect(validateTileParams('temp_new', '3', '-1', '1.png')).toBeNull();
  });
});
