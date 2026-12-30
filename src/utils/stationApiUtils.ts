export interface SpaceWeatherPayload {
  kpIndex: number;
  stormScale: 'G0' | 'G1' | 'G2' | 'G3' | 'G4' | 'G5';
  observedAt: string | null;
  source: 'NOAA SWPC' | 'Model';
  isLive: boolean;
}

const ALLOWED_TILE_LAYERS = new Set([
  'clouds_new',
  'temp_new',
  'wind_new',
  'precipitation_new',
]);

export function kpToStormScale(kp: number): SpaceWeatherPayload['stormScale'] {
  if (kp >= 9) return 'G5';
  if (kp >= 8) return 'G4';
  if (kp >= 7) return 'G3';
  if (kp >= 6) return 'G2';
  if (kp >= 5) return 'G1';
  return 'G0';
}

export function parseNoaaKpResponse(rows: unknown): SpaceWeatherPayload | null {
  if (!Array.isArray(rows) || rows.length < 2) return null;

  for (let i = rows.length - 1; i >= 1; i--) {
    const row = rows[i];
    if (Array.isArray(row) && row.length >= 2) {
      const kp = Number(row[1]);
      if (Number.isFinite(kp) && kp >= 0 && kp <= 9.5) {
        const rounded = Number(kp.toFixed(1));
        return {
          kpIndex: rounded,
          stormScale: kpToStormScale(rounded),
          observedAt: typeof row[0] === 'string' ? row[0] : null,
          source: 'NOAA SWPC',
          isLive: true,
        };
      }
    } else if (row && typeof row === 'object' && 'Kp' in row) {
      const obj = row as { Kp?: unknown; time_tag?: unknown };
      const kp = Number(obj.Kp);
      if (Number.isFinite(kp) && kp >= 0 && kp <= 9.5) {
        const rounded = Number(kp.toFixed(1));
        return {
          kpIndex: rounded,
          stormScale: kpToStormScale(rounded),
          observedAt: typeof obj.time_tag === 'string' ? obj.time_tag : null,
          source: 'NOAA SWPC',
          isLive: true,
        };
      }
    }
  }
  return null;
}

export function validateTileParams(layer: string, zRaw: string, xRaw: string, yRaw: string) {
  if (!ALLOWED_TILE_LAYERS.has(layer)) return null;
  const cleanY = yRaw.replace(/\.png$/i, '');
  const z = Number.parseInt(zRaw, 10);
  const x = Number.parseInt(xRaw, 10);
  const y = Number.parseInt(cleanY, 10);

  if (
    !Number.isInteger(z) ||
    !Number.isInteger(x) ||
    !Number.isInteger(y) ||
    String(z) !== zRaw ||
    String(x) !== xRaw ||
    String(y) !== cleanY
  ) {
    return null;
  }

  if (z < 0 || z > 18) return null;
  const maxIndex = Math.pow(2, z) - 1;
  if (x < 0 || x > maxIndex || y < 0 || y > maxIndex) return null;

  return { layer, z, x, y };
}
