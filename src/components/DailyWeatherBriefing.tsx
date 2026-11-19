'use client';

import React, { useMemo } from 'react';
import { FileText } from 'lucide-react';
import { CurrentWeatherResponse, ForecastItem, UnitType } from '@/types/weather';
import { Language } from '@/utils/i18n';
import { buildDailyWeatherBriefing } from '@/utils/briefingUtils';
import styles from './DailyWeatherBriefing.module.css';

interface DailyWeatherBriefingProps {
  current: CurrentWeatherResponse;
  hourlyItems: ForecastItem[];
  unit: UnitType;
  lang: Language;
}

export const DailyWeatherBriefing: React.FC<DailyWeatherBriefingProps> = ({
  current,
  hourlyItems,
  unit,
  lang,
}) => {
  const briefing = useMemo(
    () => buildDailyWeatherBriefing(current, hourlyItems, unit, lang),
    [current, hourlyItems, unit, lang]
  );

  return (
    <div className={styles.briefing} role="note">
      <FileText size={14} className={styles.icon} aria-hidden="true" />
      <p className={styles.text}>{briefing.summary}</p>
    </div>
  );
};
