'use client';

import React, { useState, useRef } from 'react';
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
  isLoading?: boolean;
}

export const MultiModelEnsembleCard: React.FC<MultiModelEnsembleCardProps> = ({
  ensemble,
  unit,
  lang,
  isLoading = false,
}) => {
  const [hiddenModels, setHiddenModels] = useState<Record<string, boolean>>({});
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const ui = getUiStrings(lang);

  if (!ensemble || ensemble.models.length === 0) {
    return (
      <section
        className={`glass-card surface-level-2 ${styles.card}`}
        aria-label={ui.ensembleTitle}
        aria-busy={isLoading}
      >
        <div className={styles.header}>
          <div className={styles.titleWrap}>
            <div className={styles.titleRow}>
              <Layers size={16} color="#38bdf8" aria-hidden="true" />
              <h3 className={styles.title}>{ui.ensembleTitle}</h3>
            </div>
            <p className={styles.subtitle}>
              {isLoading
                ? lang === 'id' || lang === 'ms'
                  ? 'Memuat konsensus ECMWF, GFS, ICON & JMA...'
                  : 'Loading ECMWF, GFS, ICON & JMA consensus...'
                : ui.ensembleSubtitle}
            </p>
          </div>
          <div className={`${styles.confidenceBox} ${styles.skelBox}`} />
        </div>
        <div className={styles.summaryStrip}>
          <div className={`${styles.summaryPill} ${styles.skelBar}`} />
          <div className={`${styles.summaryPill} ${styles.skelBar}`} />
        </div>
        <div className={`${styles.chartContainer} ${styles.skelChart}`} />
        <div className={styles.skelRows}>
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className={styles.skelRow} />
          ))}
        </div>
      </section>
    );
  }
  const unitSym = unit === 'metric' ? '°C' : '°F';

  const visibleModels = ensemble.models.filter((m) => !hiddenModels[m.id]);
  const allVals = (visibleModels.length > 0 ? visibleModels : ensemble.models).flatMap((m) =>
    m.temps.filter((v): v is number => v !== null)
  );
  const minVal = Math.floor(Math.min(...allVals) - 1);
  const maxVal = Math.ceil(Math.max(...allVals) + 1);
  const span = Math.max(2, maxVal - minVal);

  const svgW = 540;
  const svgH = 156;
  const padL = 34;
  const padR = 12;
  const padT = 14;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const n = Math.max(2, ensemble.hours.length);

  const xAt = (i: number) => padL + (i / (n - 1)) * plotW;
  const yAt = (v: number) => padT + (1 - (v - minVal) / span) * plotH;

  const updateHoverFromClientX = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / Math.max(1, rect.width)) * svgW;
    const ratio = (relX - padL) / Math.max(1, plotW);
    const idx = Math.max(0, Math.min(n - 1, Math.round(ratio * (n - 1))));
    setHoverIdx(idx);
  };

  const handleSvgKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setHoverIdx((prev) => (prev === null ? 0 : Math.min(n - 1, prev + 1)));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setHoverIdx((prev) => (prev === null ? n - 1 : Math.max(0, prev - 1)));
    } else if (e.key === 'Escape') {
      setHoverIdx(null);
    }
  };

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
          ref={svgRef}
          className={styles.chartSvg}
          viewBox={`0 0 ${svgW} ${svgH}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          tabIndex={0}
          aria-label={ui.ensembleTitle}
          onMouseMove={(e) => updateHoverFromClientX(e.clientX)}
          onMouseLeave={() => setHoverIdx(null)}
          onTouchMove={(e) => {
            if (e.touches[0]) updateHoverFromClientX(e.touches[0].clientX);
          }}
          onTouchEnd={() => setHoverIdx(null)}
          onKeyDown={handleSvgKeyDown}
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
                  stroke="rgba(148,163,184,0.18)"
                  strokeDasharray="3 4"
                />
                <text
                  x={padL - 6}
                  y={y + 3}
                  textAnchor="end"
                  fill="#94a3b8"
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

          {hoverIdx !== null && (
            <g>
              <line
                x1={xAt(hoverIdx)}
                y1={padT}
                x2={xAt(hoverIdx)}
                y2={svgH - padB}
                stroke="rgba(56, 189, 248, 0.65)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {ensemble.models.map((m) => {
                if (hiddenModels[m.id]) return null;
                const val = m.temps[hoverIdx];
                if (val === null || val === undefined) return null;
                return (
                  <circle
                    key={m.id}
                    cx={xAt(hoverIdx)}
                    cy={yAt(val)}
                    r="3.8"
                    fill={m.color}
                    stroke="#070b14"
                    strokeWidth="1.5"
                  />
                );
              })}
            </g>
          )}

          {[0, 6, 12, 18, n - 1].map((idx) => {
            if (!ensemble.hours[idx]) return null;
            return (
              <text
                key={idx}
                x={xAt(idx)}
                y={svgH - 6}
                textAnchor={idx === 0 ? 'start' : idx === n - 1 ? 'end' : 'middle'}
                fill="#94a3b8"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {ensemble.hours[idx]}
              </text>
            );
          })}
        </svg>

        {hoverIdx !== null && (
          <div className={styles.hoverStrip} role="status" aria-live="polite">
            <span className={styles.hoverTime}>{ensemble.hours[hoverIdx] || '--:--'}</span>
            <div className={styles.hoverValues}>
              {ensemble.models.map((m) => {
                if (hiddenModels[m.id]) return null;
                const val = m.temps[hoverIdx];
                if (val === null || val === undefined) return null;
                return (
                  <span key={m.id} className={styles.hoverItem}>
                    <span className={styles.legendDot} style={{ background: m.color }} />
                    <span>{m.name}:</span>
                    <strong>
                      {Math.round(val)}
                      {unitSym}
                    </strong>
                  </span>
                );
              })}
            </div>
          </div>
        )}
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
