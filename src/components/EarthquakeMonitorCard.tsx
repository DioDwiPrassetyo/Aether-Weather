'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Activity, AlertTriangle, ExternalLink, MapPin } from 'lucide-react';
import { Language } from '@/utils/i18n';
import type { EarthquakeEvent } from '@/app/api/earthquakes/route';
import styles from './EarthquakeMonitorCard.module.css';

interface EarthquakeMonitorCardProps {
  cityLat: number;
  cityLon: number;
  cityName: string;
  lang: Language;
  maxItems?: number;
}

function calcDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function formatRelativeTime(timeMs: number, isId: boolean): string {
  const diffMin = Math.max(1, Math.round((Date.now() - timeMs) / 60000));
  if (diffMin < 60) return isId ? `${diffMin}m lalu` : `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 48) return isId ? `${diffHr}j lalu` : `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  return isId ? `${diffDay}h lalu` : `${diffDay}d ago`;
}

export const EarthquakeMonitorCard: React.FC<EarthquakeMonitorCardProps> = ({
  cityLat,
  cityLon,
  cityName,
  lang,
  maxItems = 6,
}) => {
  const [events, setEvents] = useState<EarthquakeEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<'all' | 'BMKG' | 'USGS' | 'nearest'>('all');
  const isId = lang === 'id' || lang === 'ms';

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch('/api/earthquakes', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!controller.signal.aborted && Array.isArray(data?.events)) {
          setEvents(data.events);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const enriched = useMemo(() => {
    return events.map((ev) => ({
      ...ev,
      distanceKm: calcDistanceKm(cityLat, cityLon, ev.lat, ev.lon),
    }));
  }, [events, cityLat, cityLon]);

  const proximityAlert = useMemo(() => {
    return enriched.find((e) => e.distanceKm <= 500 && e.magnitude >= 5.0) || null;
  }, [enriched]);

  const displayed = useMemo(() => {
    let list = [...enriched];
    if (filter === 'BMKG') list = list.filter((e) => e.source === 'BMKG');
    else if (filter === 'USGS') list = list.filter((e) => e.source === 'USGS');
    else if (filter === 'nearest') list.sort((a, b) => a.distanceKm - b.distanceKm);
    return list.slice(0, maxItems);
  }, [enriched, filter, maxItems]);

  return (
    <section
      className={`glass-card surface-level-2 ${styles.card}`}
      aria-label={isId ? 'Monitor Gempa Bumi BMKG & USGS' : 'BMKG & USGS Seismic Monitor'}
    >
      <div className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <Activity size={16} color="#f59e0b" aria-hidden="true" />
            <h3 className={styles.title}>
              {isId ? 'Monitor Gempa Real-Time (BMKG & USGS)' : 'Real-Time Seismic Monitor (BMKG & USGS)'}
            </h3>
          </div>
          <p className={styles.subtitle}>
            {isId
              ? `Aktivitas seismik terbaru & jarak episentrum dari ${cityName}`
              : `Latest M4.5+ seismic feed & epicenter distance from ${cityName}`}
          </p>
        </div>

        <div className={styles.filterGroup} role="tablist">
          {(
            [
              ['all', isId ? 'Semua' : 'All'],
              ['nearest', isId ? 'Terdekat' : 'Nearest'],
              ['BMKG', 'BMKG'],
              ['USGS', 'USGS'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              className={`${styles.filterBtn} ${filter === key ? styles.filterActive : ''}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {proximityAlert && (
        <div className={styles.alertBanner} role="alert">
          <AlertTriangle size={16} color="#f87171" style={{ flexShrink: 0 }} />
          <span>
            {isId
              ? `Terdeteksi gempa M${proximityAlert.magnitude} berjarak ${proximityAlert.distanceKm} km dari ${cityName} (${proximityAlert.region}).`
              : `Detected M${proximityAlert.magnitude} quake ${proximityAlert.distanceKm} km from ${cityName} (${proximityAlert.region}).`}
          </span>
        </div>
      )}

      {loading ? (
        <div className={styles.empty}>
          {isId ? 'Memuat umpan seismik BMKG & USGS...' : 'Loading BMKG & USGS seismic feed...'}
        </div>
      ) : displayed.length === 0 ? (
        <div className={styles.empty}>
          {isId ? 'Belum ada catatan gempa untuk filter ini.' : 'No seismic events for this filter.'}
        </div>
      ) : (
        <div className={styles.list}>
          {displayed.map((ev) => {
            const magClass =
              ev.magnitude >= 6.0
                ? styles.magStrong
                : ev.magnitude >= 5.0
                ? styles.magModerate
                : styles.magNormal;

            const isRecentOrNear =
              Date.now() - ev.timeMs <= 2 * 3600 * 1000 || ev.distanceKm <= 500;

            return (
              <a
                key={ev.id}
                href={ev.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.item}
              >
                <div className={`${styles.magBox} ${magClass}`}>
                  {isRecentOrNear && <span className={styles.seismicPing} aria-hidden="true" />}
                  <span className={styles.magVal}>{ev.magnitude.toFixed(1)}</span>
                  <span className={styles.magUnit}>MAG</span>
                </div>

                <div className={styles.body}>
                  <div className={styles.regionRow}>
                    <span className={styles.region}>{ev.region}</span>
                    <ExternalLink size={12} color="#64748b" style={{ flexShrink: 0 }} />
                  </div>

                  <div className={styles.metaRow}>
                    <span
                      className={`${styles.sourcePill} ${
                        ev.source === 'BMKG' ? styles.srcBmkg : styles.srcUsgs
                      }`}
                    >
                      {ev.source}
                    </span>
                    <span>
                      {isId ? `Kedalaman ${ev.depthKm} km` : `Depth ${ev.depthKm} km`}
                    </span>
                    <span>&bull;</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <MapPin size={10} /> {ev.distanceKm.toLocaleString()} km
                    </span>
                    <span>&bull;</span>
                    <span>{formatRelativeTime(ev.timeMs, isId)}</span>
                  </div>

                  {ev.tsunamiWarning && (
                    <span className={styles.tsunamiTag}>
                      <AlertTriangle size={11} aria-hidden="true" />{' '}
                      {isId ? 'BERPOTENSI TSUNAMI' : 'TSUNAMI ADVISORY'}
                    </span>
                  )}
                </div>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
};
