import { describe, expect, it } from 'vitest';
import { getMoonPhase } from './astronomyUtils';

describe('astronomy utilities', () => {
  it('identifies reference new moon epoch with ~0% illumination', () => {
    const info = getMoonPhase(947182440);
    expect(info.key).toBe('new_moon');
    expect(info.illuminationPct).toBeLessThanOrEqual(2);
    expect(info.tidalState).toBe('spring');
  });

  it('identifies full moon half a synodic month after new moon', () => {
    const halfSynodicSec = Math.round((29.53058867 / 2) * 86400);
    const info = getMoonPhase(947182440 + halfSynodicSec);
    expect(info.key).toBe('full_moon');
    expect(info.illuminationPct).toBeGreaterThanOrEqual(98);
    expect(info.tidalState).toBe('spring');
  });

  it('keeps illumination, lunar distance, and age within physical bounds', () => {
    const info = getMoonPhase(1_795_000_000);
    expect(info.illuminationPct).toBeGreaterThanOrEqual(0);
    expect(info.illuminationPct).toBeLessThanOrEqual(100);
    expect(info.ageDays).toBeGreaterThanOrEqual(0);
    expect(info.ageDays).toBeLessThanOrEqual(30);
    expect(info.lunarDistanceKm).toBeGreaterThan(350_000);
    expect(info.lunarDistanceKm).toBeLessThan(410_000);
  });
});
