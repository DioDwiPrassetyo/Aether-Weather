'use client';

import React, { useState } from 'react';
import { CloudRain, CheckCircle2 } from 'lucide-react';
import { Language } from '@/utils/i18n';
import { getUiStrings } from '@/utils/uiLocales';
import { MinutelyNowcastResult } from '@/utils/extendedWeatherApi';
import styles from './NowcastRainBar.module.css';

interface NowcastRainBarProps {
  nowcast: MinutelyNowcastResult | null;
  lang: Language;
}

export const NowcastRainBar: React.FC<NowcastRainBarProps> = ({ nowcast, lang }) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  if (!nowcast || nowcast.slices.length === 0) return null;

  const ui = getUiStrings(lang);

  let headline = ui.nowcastDryAll;
  if (nowcast.status === 'starts_in' && nowcast.minutesUntilChange !== null && nowcast.changeTimeLabel) {
    headline = ui.nowcastStartsIn(nowcast.minutesUntilChange, nowcast.changeTimeLabel);
  } else if (
    nowcast.status === 'ongoing_ends_in' &&
    nowcast.minutesUntilChange !== null &&
    nowcast.changeTimeLabel
  ) {
    headline = ui.nowcastEndsIn(nowcast.minutesUntilChange, nowcast.changeTimeLabel);
  } else if (nowcast.status === 'ongoing_all') {
    headline = ui.nowcastOngoingAll;
  }

  const isDry = nowcast.status === 'dry_all';
  const scaleMax = Math.max(4, nowcast.maxMmPerHour);
  const activeSlice = selectedIdx !== null ? nowcast.slices[selectedIdx] : null;

  return (
    <div className={styles.wrapper} aria-label={ui.nowcastTitle}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <span className={`${styles.dot} ${isDry ? styles.dotDry : styles.dotWet}`} />
          {isDry ? (
            <CheckCircle2 size={14} color="#34d399" aria-hidden="true" />
          ) : (
            <CloudRain size={14} color="#38bdf8" aria-hidden="true" />
          )}
          <span className={styles.headline}>{headline}</span>
        </div>
        <span className={styles.metaBadge}>
          {isDry
            ? '0.0 mm/h'
            : `${ui.nowcastPeak}: ${nowcast.maxMmPerHour.toFixed(1)} mm/h (${nowcast.peakTimeLabel})`}
        </span>
      </div>

      <div className={styles.barsGrid} role="list">
        {nowcast.slices.map((slice, idx) => {
          const pct =
            slice.mmPerHour < 0.15
              ? 12
              : Math.max(24, Math.min(100, Math.round((slice.mmPerHour / scaleMax) * 100)));
          const levelClass =
            slice.level === 'heavy'
              ? styles.levelHeavy
              : slice.level === 'moderate'
              ? styles.levelModerate
              : slice.level === 'light'
              ? styles.levelLight
              : slice.level === 'drizzle'
              ? styles.levelDrizzle
              : styles.levelDry;
          const isSelected = selectedIdx === idx;

          return (
            <button
              key={slice.dt}
              type="button"
              className={`${styles.barCol} ${isSelected ? styles.barActive : ''}`}
              onClick={() => setSelectedIdx(isSelected ? null : idx)}
              onMouseEnter={() => setSelectedIdx(idx)}
              onMouseLeave={() => setSelectedIdx(null)}
              aria-label={`${slice.timeLabel}: ${slice.mmPerHour} mm/h`}
            >
              <div className={styles.barTrack}>
                <div
                  key={`${slice.dt}-${nowcast.fetchedAt}`}
                  className={`${styles.barFill} ${levelClass}`}
                  style={{ height: `${pct}%`, animationDelay: `${idx * 35}ms` }}
                />
              </div>
              <span className={styles.barTime}>{idx === 0 ? ui.nowcastNow : slice.timeLabel}</span>
            </button>
          );
        })}
      </div>

      {activeSlice && (
        <div className={styles.detailStrip}>
          <span>{activeSlice.timeLabel}</span>
          <strong>{activeSlice.mmPerHour.toFixed(2)} mm/h</strong>
        </div>
      )}
    </div>
  );
};
