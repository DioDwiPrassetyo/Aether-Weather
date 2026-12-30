'use client';

import React from 'react';
import { HeartPulse, Sun, Flower2, Gauge, ThermometerSun } from 'lucide-react';
import { UnitType } from '@/types/weather';
import { Language } from '@/utils/i18n';
import { getUiStrings } from '@/utils/uiLocales';
import { HealthUvTelemetry } from '@/utils/extendedWeatherApi';
import styles from './HealthAllergyCard.module.css';

interface HealthAllergyCardProps {
  telemetry: HealthUvTelemetry | null;
  unit: UnitType;
  lang: Language;
  layout?: 'grid' | 'strip';
  isLoading?: boolean;
}

export const HealthAllergyCard: React.FC<HealthAllergyCardProps> = ({
  telemetry,
  unit,
  lang,
  layout = 'grid',
  isLoading = false,
}) => {
  const ui = getUiStrings(lang);
  if (!telemetry) {
    return (
      <section
        className={`glass-card surface-level-3 ${styles.card}`}
        aria-label={ui.healthTitle}
        aria-busy={isLoading}
      >
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <HeartPulse size={16} color="#34d399" aria-hidden="true" />
            <h3 className={styles.title}>{ui.healthTitle}</h3>
          </div>
          <p className={styles.subtitle}>
            {isLoading
              ? lang === 'id' || lang === 'ms'
                ? 'Menyinkronkan data UV live, polen & WBGT...'
                : 'Syncing live UV, pollen & WBGT telemetry...'
              : ui.healthSubtitle}
          </p>
        </div>
        <div className={`${styles.grid} ${layout === 'strip' ? styles.gridStrip : ''}`}>
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className={`${styles.tile} ${styles.skeletonTile}`}>
              <div className={styles.skelLineShort} />
              <div className={styles.skelLineBig} />
              <div className={styles.skelLineSub} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  const uvBadgeClass =
    telemetry.uvIndex >= 8
      ? styles.bDanger
      : telemetry.uvIndex >= 6
      ? styles.bHigh
      : telemetry.uvIndex >= 3
      ? styles.bMod
      : styles.bLow;

  const uvLevelLabel =
    telemetry.uvIndex >= 8
      ? ui.levelVeryHigh
      : telemetry.uvIndex >= 6
      ? ui.levelHigh
      : telemetry.uvIndex >= 3
      ? ui.levelModerate
      : ui.levelLow;

  const pollenBadgeClass =
    telemetry.pollen.level === 'very_high'
      ? styles.bDanger
      : telemetry.pollen.level === 'high'
      ? styles.bHigh
      : telemetry.pollen.level === 'moderate'
      ? styles.bMod
      : styles.bLow;

  const pollenLabel =
    telemetry.pollen.level === 'very_high'
      ? ui.levelVeryHigh
      : telemetry.pollen.level === 'high'
      ? ui.levelHigh
      : telemetry.pollen.level === 'moderate'
      ? ui.levelModerate
      : ui.levelLow;

  const migraineBadgeClass =
    telemetry.barometric.migraineRisk === 'high'
      ? styles.bDanger
      : telemetry.barometric.migraineRisk === 'moderate'
      ? styles.bMod
      : styles.bLow;

  const migraineLevelLabel =
    telemetry.barometric.migraineRisk === 'high'
      ? ui.levelHigh
      : telemetry.barometric.migraineRisk === 'moderate'
      ? ui.levelModerate
      : ui.levelLow;

  const wbgtBadgeClass =
    telemetry.wbgt.level === 'danger'
      ? styles.bDanger
      : telemetry.wbgt.level === 'extreme_caution'
      ? styles.bHigh
      : telemetry.wbgt.level === 'caution'
      ? styles.bMod
      : styles.bLow;

  const wbgtLevelLabel =
    telemetry.wbgt.level === 'danger'
      ? ui.wbgtDanger
      : telemetry.wbgt.level === 'extreme_caution'
      ? ui.wbgtExtremeCaution
      : telemetry.wbgt.level === 'caution'
      ? ui.wbgtCaution
      : ui.wbgtSafe;

  const wbgtDisplay =
    unit === 'imperial'
      ? `${((telemetry.wbgt.valueC * 9) / 5 + 32).toFixed(1)}°F`
      : `${telemetry.wbgt.valueC.toFixed(1)}°C`;

  const deltaSign = telemetry.barometric.delta6hHpa > 0 ? '+' : '';

  return (
    <section className={`glass-card surface-level-3 ${styles.card}`} aria-label={ui.healthTitle}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <HeartPulse size={16} color="#34d399" aria-hidden="true" />
          <h3 className={styles.title}>{ui.healthTitle}</h3>
        </div>
        <p className={styles.subtitle}>{ui.healthSubtitle}</p>
      </div>

      <div className={`${styles.grid} ${layout === 'strip' ? styles.gridStrip : ''}`}>
        {/* 1. Live UV Index & Solar Irradiance */}
        <div className={styles.tile}>
          <div className={styles.tileTop}>
            <span className={styles.tileLabel}>
              <Sun size={13} color="#fbbf24" />
              {ui.uvLiveLabel}
            </span>
            <span className={`${styles.badge} ${uvBadgeClass}`}>{uvLevelLabel}</span>
          </div>
          <div className={styles.valueRow}>
            <span className={styles.bigVal}>{telemetry.uvIndex.toFixed(1)}</span>
            <span className={styles.subVal}>{telemetry.solarRadiationWm2} W/m²</span>
          </div>
          <div className={styles.breakdown}>
            <span>
              {ui.uvPeakLabel}: {telemetry.uvPeakToday.toFixed(1)} ({telemetry.uvPeakTimeLabel})
            </span>
          </div>
        </div>

        {/* 2. Pollen & Aero-Allergen / Dust */}
        <div className={styles.tile}>
          <div className={styles.tileTop}>
            <span className={styles.tileLabel}>
              <Flower2 size={13} color="#a78bfa" />
              {ui.pollenAllergyLabel}
            </span>
            <span className={`${styles.badge} ${pollenBadgeClass}`}>{pollenLabel}</span>
          </div>
          <div className={styles.valueRow}>
            <span className={styles.bigVal}>
              {telemetry.pollen.hasRegionalPollenData
                ? `${telemetry.pollen.total}`
                : `${telemetry.pollen.dustUgM3}`}
            </span>
            <span className={styles.subVal}>
              {telemetry.pollen.hasRegionalPollenData ? 'gr/m³' : 'µg/m³ dust'}
            </span>
          </div>
          <div className={styles.breakdown}>
            {telemetry.pollen.hasRegionalPollenData ? (
              <>
                <span>
                  {ui.pollenTree}: {telemetry.pollen.tree}
                </span>
                <span>
                  {ui.pollenGrass}: {telemetry.pollen.grass}
                </span>
                <span>
                  {ui.pollenWeed}: {telemetry.pollen.weed}
                </span>
              </>
            ) : (
              <span>
                {ui.dustLabel}: {telemetry.pollen.dustUgM3} µg/m³
              </span>
            )}
          </div>
        </div>

        {/* 3. Barometric Migraine & Joint Risk */}
        <div className={styles.tile}>
          <div className={styles.tileTop}>
            <span className={styles.tileLabel}>
              <Gauge size={13} color="#38bdf8" />
              {ui.migraineLabel}
            </span>
            <span className={`${styles.badge} ${migraineBadgeClass}`}>{migraineLevelLabel}</span>
          </div>
          <div className={styles.valueRow}>
            <span className={styles.bigVal}>
              {deltaSign}
              {telemetry.barometric.delta6hHpa} hPa
            </span>
            <span className={styles.subVal}>{telemetry.barometric.currentHpa} hPa</span>
          </div>
          <div className={styles.breakdown}>
            <span>{ui.pressureDelta6h}</span>
          </div>
        </div>

        {/* 4. Outdoor Heat Stress (WBGT) */}
        <div className={styles.tile}>
          <div className={styles.tileTop}>
            <span className={styles.tileLabel}>
              <ThermometerSun size={13} color="#fb923c" />
              {ui.wbgtLabel}
            </span>
            <span className={`${styles.badge} ${wbgtBadgeClass}`}>{wbgtLevelLabel}</span>
          </div>
          <div className={styles.valueRow}>
            <span className={styles.bigVal}>{wbgtDisplay}</span>
            <span className={styles.subVal}>WBGT</span>
          </div>
          <div className={styles.breakdown}>
            <span>
              {ui.solarRadLabel}: {telemetry.solarRadiationWm2} W/m²
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
