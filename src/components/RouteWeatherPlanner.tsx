'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Navigation,
  Route,
  CheckCircle2,
  AlertTriangle,
  CloudLightning,
  Droplets,
  Wind,
  Loader2,
  ArrowLeftRight,
} from 'lucide-react';
import { CurrentWeatherResponse, UnitType } from '@/types/weather';
import { Language } from '@/utils/i18n';
import { getUiStrings } from '@/utils/uiLocales';
import { I18N } from '@/utils/weatherUtils';
import { fetchRouteWeather, RouteWeatherResult } from '@/utils/extendedWeatherApi';
import { MiniWeatherIcon } from '@/components/WeatherIcons';
import styles from './RouteWeatherPlanner.module.css';

interface RouteWeatherPlannerProps {
  current: CurrentWeatherResponse;
  unit: UnitType;
  lang: Language;
}

const ROUTE_PRESETS: { origin: string; dest: string; label: string }[] = [
  { origin: 'Jakarta', dest: 'Bandung', label: 'Jakarta → Bandung' },
  { origin: 'Surabaya', dest: 'Malang', label: 'Surabaya → Malang' },
  { origin: 'Tokyo', dest: 'Osaka', label: 'Tokyo → Osaka' },
  { origin: 'London', dest: 'Manchester', label: 'London → Manchester' },
];

export const RouteWeatherPlanner: React.FC<RouteWeatherPlannerProps> = ({
  current,
  unit,
  lang,
}) => {
  const ui = getUiStrings(lang);
  const unitSym = unit === 'metric' ? '°C' : '°F';

  const defaultDest =
    current.name.toLowerCase().includes('jakarta')
      ? 'Bandung'
      : current.name.toLowerCase().includes('bandung')
      ? 'Jakarta'
      : current.sys.country === 'ID'
      ? 'Yogyakarta'
      : current.sys.country === 'JP'
      ? 'Osaka'
      : 'London';

  const [origin, setOrigin] = useState<string>(current.name);
  const [dest, setDest] = useState<string>(defaultDest);
  const [departOffset, setDepartOffset] = useState<number>(0);
  const [result, setResult] = useState<RouteWeatherResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    setOrigin(current.name);
    setDest(defaultDest);
  }, [current.name, defaultDest]);

  const runAnalysis = useCallback(
    async (origStr: string, destStr: string, offsetH: number) => {
      if (!origStr.trim() || !destStr.trim()) return;
      setLoading(true);
      setError('');
      try {
        const useCurrentCoords = origStr.trim().toLowerCase() === current.name.toLowerCase();
        const data = await fetchRouteWeather(
          useCurrentCoords
            ? { name: current.name, lat: current.coord.lat, lon: current.coord.lon }
            : { name: origStr.trim() },
          destStr.trim(),
          offsetH,
          unit,
          current.timezone
        );
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to calculate route weather.');
      } finally {
        setLoading(false);
      }
    },
    [current.name, current.coord.lat, current.coord.lon, current.timezone, unit]
  );

  // Auto-run once on mount for the active city
  useEffect(() => {
    void runAnalysis(current.name, defaultDest, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current.name, unit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAnalysis(origin, dest, departOffset);
  };

  const hoursUntilTomorrow7 = (() => {
    const now = new Date();
    const tmr = new Date(now);
    tmr.setDate(now.getDate() + 1);
    tmr.setHours(7, 0, 0, 0);
    return Math.max(1, Math.round((tmr.getTime() - now.getTime()) / 3600000));
  })();

  const departChoices = [
    { label: ui.routeDepartNow, hours: 0 },
    { label: ui.routeDepartPlus1h, hours: 1 },
    { label: ui.routeDepartPlus3h, hours: 3 },
    { label: ui.routeDepartTomorrow, hours: hoursUntilTomorrow7 },
  ];

  const formatDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <section className={`glass-card surface-level-2 ${styles.card}`} aria-label={ui.routeTitle}>
      <div className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <Route size={17} color="#38bdf8" aria-hidden="true" />
            <h3 className={styles.title}>{ui.routeTitle}</h3>
          </div>
          <p className={styles.subtitle}>{ui.routeSubtitle}</p>
        </div>
      </div>

      <form className={styles.formGrid} onSubmit={handleSubmit}>
        <label className={styles.field}>
          <span className={styles.label}>{ui.routeOrigin}</span>
          <input
            type="text"
            className={styles.input}
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            required
          />
        </label>

        <button
          type="button"
          className={styles.chipBtn}
          style={{ alignSelf: 'end', height: 38, padding: '0 10px' }}
          onClick={() => {
            const nextOrig = dest;
            const nextDest = origin;
            setOrigin(nextOrig);
            setDest(nextDest);
            void runAnalysis(nextOrig, nextDest, departOffset);
          }}
          title={lang === 'id' || lang === 'ms' ? 'Tukar Asal & Tujuan' : 'Swap Origin & Destination'}
          aria-label={lang === 'id' || lang === 'ms' ? 'Tukar Asal & Tujuan' : 'Swap Origin & Destination'}
        >
          <ArrowLeftRight size={14} aria-hidden="true" />
        </button>

        <label className={styles.field}>
          <span className={styles.label}>{ui.routeDest}</span>
          <input
            type="text"
            className={styles.input}
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            placeholder={ui.routeDestPlaceholder}
            required
          />
        </label>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? (
            <>
              <Loader2 size={14} className="spinning" />
              <span>{ui.routeAnalyzing}</span>
            </>
          ) : (
            <>
              <Navigation size={14} />
              <span>{ui.routeAnalyzeBtn}</span>
            </>
          )}
        </button>
      </form>

      <div className={styles.controlsRow}>
        <div className={styles.pillGroup}>
          <span className={styles.pillLabel}>{ui.routeDepart}:</span>
          {departChoices.map((opt) => (
            <button
              key={opt.label}
              type="button"
              className={`${styles.chipBtn} ${departOffset === opt.hours ? styles.chipActive : ''}`}
              onClick={() => {
                setDepartOffset(opt.hours);
                void runAnalysis(origin, dest, opt.hours);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className={styles.pillGroup}>
          <span className={styles.pillLabel}>{ui.routePresetsLabel}:</span>
          {ROUTE_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className={styles.chipBtn}
              onClick={() => {
                setOrigin(p.origin);
                setDest(p.dest);
                void runAnalysis(p.origin, p.dest, departOffset);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className={styles.errorBox}>{error}</div>}

      {result && (
        <>
          <div
            className={`${styles.verdictBanner} ${
              result.verdict === 'hazard'
                ? styles.verdictHazard
                : result.verdict === 'caution'
                ? styles.verdictCaution
                : styles.verdictOptimal
            }`}
          >
            <div className={styles.verdictTitle}>
              {result.verdict === 'hazard' ? (
                <CloudLightning size={16} color="#f87171" />
              ) : result.verdict === 'caution' ? (
                <AlertTriangle size={16} color="#fbbf24" />
              ) : (
                <CheckCircle2 size={16} color="#34d399" />
              )}
              <span>
                {result.verdict === 'hazard'
                  ? ui.routeHazard
                  : result.verdict === 'caution'
                  ? ui.routeCaution
                  : ui.routeOptimal}
              </span>
            </div>

            <div className={styles.routeMetrics}>
              <span>{result.isRoadRouted ? ui.routeRoadLabel : ui.routeDirectLabel}</span>
              <span>&bull;</span>
              <span>{result.distanceKm} km</span>
              <span>&bull;</span>
              <span>~{formatDuration(result.durationMinutes)}</span>
            </div>
          </div>

          <div className={styles.timeline}>
            {result.waypoints.map((wp) => (
              <div
                key={wp.index}
                className={`${styles.segmentCard} ${
                  wp.hazard === 'severe'
                    ? styles.segSevere
                    : wp.hazard === 'caution'
                    ? styles.segCaution
                    : ''
                }`}
              >
                <div className={styles.segHeader}>
                  <span className={styles.segLabel} title={wp.label}>
                    {wp.label}
                  </span>
                  <span className={styles.segEta}>{wp.etaLabel}</span>
                </div>

                <div className={styles.segMain}>
                  <MiniWeatherIcon weatherId={wp.weatherId} isNight={wp.isNight} size={22} />
                  <span className={styles.segTemp}>
                    {wp.temp}
                    {unitSym}
                  </span>
                </div>

                <span className={styles.segCond}>
                  {I18N.translate(wp.weatherDescription, lang)}
                </span>

                <div className={styles.segMeta}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <Droplets size={10} color="#38bdf8" />
                    {wp.pop}%
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <Wind size={10} color="#94a3b8" />
                    {unit === 'imperial'
                      ? `${Math.round(wp.windKmh * 0.621371)} mph`
                      : `${wp.windKmh} ${lang === 'id' || lang === 'ms' ? 'km/j' : 'km/h'}`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
};
