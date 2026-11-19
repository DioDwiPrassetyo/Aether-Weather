'use client';

import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { UnitType } from '@/types/weather';
import { Language } from '@/utils/i18n';
import { getUiStrings } from '@/utils/uiLocales';
import { EnsembleForecastResult } from '@/utils/extendedWeatherApi';
import styles from './MultiModelEnsembleCard.module.css';

interface MultiModelEnsembleCardProps {
  ensemble: EnsembleForecastResult | null;
  unit: UnitType;
  lang: Language;
}

export const MultiModelEnsembleCard: React.FC<MultiModelEnsembleCardProps> = ({
  ensemble,
  unit,
  lang,
}) => {
  const [hiddenModels, setHiddenModels] = useState<Record<string, boolean>>({});
  if (!ensemble || ensemble.models.length === 0) return null;

  const ui = getUiStrings(lang);
  const unitSym = unit === 'metric' ? '°C' : '°F';

  const visibleModels = ensemble.models.filter((m) => !hiddenModels[m.id]);
  const allVals = (visibleModels.length > 0 ? visibleModels : ensemble.models).flatMap((m) =>
    m.temps.filter((v): v is number => v !== null)
  );
  const minVal = Math.floor(Math.min(...allVals) - 1);
  const maxVal = Math.ceil(Math.max(...allVals) + 1);
  const span = Math.max(2, maxVal - minVal);

  const svgW = 540;
  const svgH = 148;
  const padL = 32;
  const padR = 10;
  const padT = 12;
  const padB = 24;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const n = Math.max(2, ensemble.hours.length);

  const xAt = (i: number) => padL + (i / (n - 1)) * plotW;
  const yAt = (v: number) => padT + (1 - (v - minVal) / span) * plotH;

  const confClass =
    ensemble.confidenceScore >= 82
      ? styles.confHigh
      : ensemble.confidenceScore >= 65
      ? styles.confMid
      : styles.confLow;

  const confTier =
    ensemble.confidenceScore >= 82
      ? ui.confidenceHigh
      : ensemble.confidenceScore >= 65
      ? ui.confidenceMedium
      : ui.confidenceLow;

  const dryCount = ensemble.totalModels - ensemble.rainConsensusCount;
  const rainText =
    ensemble.rainConsensusCount >= dryCount
      ? ui.modelsAgreeRain(ensemble.rainConsensusCount, ensemble.totalModels)
      : ui.modelsAgreeDry(dryCount, ensemble.totalModels);

  const toggleModel = (id: string) => {
    setHiddenModels((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className={`glass-card surface-level-2 ${styles.card}`} aria-label={ui.ensembleTitle}>
      <div className={styles.header}>
        <div className={styles.titleWrap}>
          <div className={styles.titleRow}>
            <Layers size={16} color="#38bdf8" aria-hidden="true" />
            <h3 className={styles.title}>{ui.ensembleTitle}</h3>
          </div>
          <p className={styles.subtitle}>{ui.ensembleSubtitle}</p>
        </div>

        <div className={styles.confidenceBox}>
          <span className={`${styles.confidenceScore} ${confClass}`}>
            {ensemble.confidenceScore}%
          </span>
          <div className={styles.confidenceMeta}>
            <span className={styles.confidenceLabel}>{ui.confidenceLabel}</span>
            <span className={styles.confidenceTier}>{confTier}</span>
          </div>
        </div>
      </div>

      <div className={styles.summaryStrip}>
        <div className={styles.summaryPill}>
          <span className={styles.summaryKey}>{ui.modelSpread}</span>
          <span className={styles.summaryVal}>
            ±{ensemble.avgSpread}
            {unitSym}
          </span>
        </div>
        <div className={styles.summaryPill}>
          <span className={styles.summaryKey}>{ui.rainConsensus}</span>
          <span className={styles.summaryVal}>{rainText}</span>
        </div>
      </div>

      <div className={styles.legendRow}>
        {ensemble.models.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`${styles.legendBtn} ${hiddenModels[m.id] ? styles.legendHidden : ''}`}
            onClick={() => toggleModel(m.id)}
            aria-pressed={!hiddenModels[m.id]}
          >
            <span className={styles.legendDot} style={{ background: m.color }} />
            <span>{m.name}</span>
          </button>
        ))}
      </div>

      <div className={styles.chartContainer}>
        <svg
          className={styles.chartSvg}
          viewBox={`0 0 ${svgW} ${svgH}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={ui.ensembleTitle}
        >
          {[0, 0.5, 1].map((frac) => {
            const y = padT + frac * plotH;
            const val = Math.round(maxVal - frac * span);
            return (
              <g key={frac}>
                <line
                  x1={padL}
                  y1={y}
                  x2={svgW - padR}
                  y2={y}
                  stroke="rgba(255,255,255,0.07)"
                  strokeDasharray="3 4"
                />
                <text
                  x={padL - 6}
                  y={y + 3}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                >
                  {val}°
                </text>
              </g>
            );
          })}

          {ensemble.models.map((m, modelIdx) => {
            if (hiddenModels[m.id]) return null;
            const pts = m.temps
              .map((v, i) => (v !== null ? `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}` : null))
              .filter(Boolean)
              .join(' ');
            if (!pts) return null;
            return (
              <polyline
                key={`${m.id}-${ensemble.fetchedAt}`}
                pathLength={100}
                className={styles.modelLine}
                style={{ animationDelay: `${modelIdx * 90}ms` }}
                fill="none"
                stroke={m.color}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={pts}
              />
            );
          })}

          {[0, 6, 12, 18, n - 1].map((idx) => {
            if (!ensemble.hours[idx]) return null;
            return (
              <text
                key={idx}
                x={xAt(idx)}
                y={svgH - 4}
                textAnchor={idx === 0 ? 'start' : idx === n - 1 ? 'end' : 'middle'}
                fill="#64748b"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {ensemble.hours[idx]}
              </text>
            );
          })}
        </svg>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{ui.modelColumn}</th>
              <th>{ui.rangeColumn}</th>
              <th>{ui.rain24hColumn}</th>
            </tr>
          </thead>
          <tbody>
            {ensemble.models.map((m) => (
              <tr key={m.id}>
                <td>
                  <span className={styles.modelCell}>
                    <span className={styles.legendDot} style={{ background: m.color }} />
                    <span>{m.name}</span>
                    <span className={styles.agencyTag}>{m.agency}</span>
                  </span>
                </td>
                <td className={styles.mono}>
                  {Math.round(m.minTemp)}° – {Math.round(m.maxTemp)}
                  {unitSym}
                </td>
                <td className={styles.mono}>
                  {m.totalRainMm > 0 ? `${m.totalRainMm} mm` : '0.0 mm'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
