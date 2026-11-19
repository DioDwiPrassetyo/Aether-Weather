'use client';

import React from 'react';
import { Download, FileSpreadsheet, FileJson } from 'lucide-react';
import {
  CurrentWeatherResponse,
  ForecastItem,
  ForecastResponse,
  AirPollutionResponse,
  UnitType,
} from '@/types/weather';
import { Language } from '@/utils/i18n';
import {
  EnsembleForecastResult,
  HealthUvTelemetry,
  MinutelyNowcastResult,
} from '@/utils/extendedWeatherApi';
import { buildTelemetryCsv, buildTelemetryJson } from '@/utils/briefingUtils';
import styles from './DataExportBar.module.css';

interface DataExportBarProps {
  current: CurrentWeatherResponse;
  hourlyItems: ForecastItem[];
  forecast: ForecastResponse | null;
  airPollution: AirPollutionResponse | null;
  nowcast: MinutelyNowcastResult | null;
  ensemble: EnsembleForecastResult | null;
  healthTelemetry: HealthUvTelemetry | null;
  unit: UnitType;
  lang: Language;
  onShowToast?: (msg: string, type?: 'info' | 'success' | 'error') => void;
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const DataExportBar: React.FC<DataExportBarProps> = ({
  current,
  hourlyItems,
  forecast,
  airPollution,
  nowcast,
  ensemble,
  healthTelemetry,
  unit,
  lang,
  onShowToast,
}) => {
  const isId = lang === 'id' || lang === 'ms';
  const safeCity = current.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const dateStamp = new Date().toISOString().slice(0, 10);

  const handleExportCsv = () => {
    const csv = buildTelemetryCsv(current, hourlyItems, unit);
    const filename = `weatheraether-${safeCity}-${dateStamp}.csv`;
    triggerDownload(csv, filename, 'text/csv;charset=utf-8;');
    onShowToast?.(isId ? `Data CSV diunduh (${filename})` : `CSV exported (${filename})`, 'success');
  };

  const handleExportJson = () => {
    const json = buildTelemetryJson({
      current,
      hourlyItems,
      forecast,
      airPollution,
      nowcast,
      ensemble,
      healthTelemetry,
      unit,
    });
    const filename = `weatheraether-${safeCity}-${dateStamp}.json`;
    triggerDownload(json, filename, 'application/json;charset=utf-8;');
    onShowToast?.(
      isId ? `Bundle JSON diunduh (${filename})` : `JSON bundle exported (${filename})`,
      'success'
    );
  };

  return (
    <section
      className={`glass-card surface-level-3 ${styles.bar}`}
      aria-label={isId ? 'Ekspor Data Telemetri' : 'Telemetry Data Export'}
    >
      <div className={styles.left}>
        <div className={styles.titleRow}>
          <Download size={15} color="#38bdf8" aria-hidden="true" />
          <span>
            {isId ? 'Ekspor Dataset Telemetri (CSV / JSON)' : 'Export Telemetry Dataset (CSV / JSON)'}
          </span>
        </div>
        <p className={styles.sub}>
          {isId
            ? `Unduh data prakiraan 24 jam, 5 hari, multi-model & biometeorologi untuk ${current.name}`
            : `Download 24h hourly, 5-day forecast, ensemble & health telemetry for ${current.name}`}
        </p>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.btn} onClick={handleExportCsv}>
          <FileSpreadsheet size={14} color="#34d399" />
          <span>Export CSV</span>
        </button>
        <button type="button" className={styles.btn} onClick={handleExportJson}>
          <FileJson size={14} color="#38bdf8" />
          <span>Export JSON</span>
        </button>
      </div>
    </section>
  );
};
