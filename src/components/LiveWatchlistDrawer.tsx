'use client';

import React, { useEffect, useState } from 'react';
import { Star, X, ArrowLeftRight, Plus } from 'lucide-react';
import { FavoriteLocation, UnitType } from '@/types/weather';
import { Language } from '@/utils/i18n';
import { getUiStrings } from '@/utils/uiLocales';
import { fetchWatchlistWeather, WatchlistWeatherItem } from '@/utils/extendedWeatherApi';
import { MiniWeatherIcon } from '@/components/WeatherIcons';
import styles from './LiveWatchlistDrawer.module.css';

interface LiveWatchlistDrawerProps {
  favorites: FavoriteLocation[];
  currentCity: string;
  currentTemp?: number;
  isCurrentPinned?: boolean;
  unit: UnitType;
  lang: Language;
  onSelectCity: (city: string, lat?: number, lon?: number) => void;
  onCompareCity?: (city: string) => void;
  onPinCurrent?: () => void;
  onRemoveFavorite: (city: string) => void;
}

export const LiveWatchlistDrawer: React.FC<LiveWatchlistDrawerProps> = ({
  favorites,
  currentCity,
  currentTemp,
  isCurrentPinned = false,
  unit,
  lang,
  onSelectCity,
  onCompareCity,
  onPinCurrent,
  onRemoveFavorite,
}) => {
  const [liveItems, setLiveItems] = useState<WatchlistWeatherItem[]>([]);
  const ui = getUiStrings(lang);
  const isId = lang === 'id' || lang === 'ms';
  const unitSym = unit === 'metric' ? '°C' : '°F';

  useEffect(() => {
    if (favorites.length === 0) {
      setLiveItems([]);
      return;
    }
    const controller = new AbortController();
    void fetchWatchlistWeather(favorites, unit, controller.signal).then((res) => {
      if (!controller.signal.aborted && res.length > 0) {
        setLiveItems(res);
      }
    });
    return () => controller.abort();
  }, [favorites, unit]);

  if (favorites.length === 0) return null;

  const displayItems = favorites.map((fav) => {
    const live = liveItems.find((item) => item.city.toLowerCase() === fav.city.toLowerCase());
    return {
      ...fav,
      temp: live?.temp ?? null,
      weatherId: live?.weatherId ?? 800,
      isNight: live?.isNight ?? false,
      localTime: live?.localTime ?? '--:--',
    };
  });

  return (
    <section className={styles.section} aria-label={ui.watchlistTitle}>
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <Star size={12} color="#facc15" fill="#facc15" aria-hidden="true" />
          <span>{ui.watchlistTitle}</span>
          <span className={styles.countPill}>{favorites.length}</span>
        </div>

        {!isCurrentPinned && currentCity && onPinCurrent && (
          <button
            type="button"
            className={styles.pinQuickBtn}
            onClick={onPinCurrent}
          >
            <Plus size={11} aria-hidden="true" />
            <span>{isId ? `Sematkan ${currentCity}` : `Pin ${currentCity}`}</span>
          </button>
        )}
      </div>

      <div className={styles.strip} role="list">
        {displayItems.map((item) => {
          const isActive = item.city.toLowerCase() === currentCity.toLowerCase();
          const tempDelta =
            !isActive && item.temp !== null && currentTemp !== undefined
              ? item.temp - Math.round(currentTemp)
              : null;

          return (
            <div
              key={`${item.city}-${item.lat}-${item.lon}`}
              role="listitem"
              className={`${styles.card} ${isActive ? styles.cardActive : ''}`}
            >
              <button
                type="button"
                className={styles.cardMainBtn}
                onClick={() => onSelectCity(item.city, item.lat, item.lon)}
              >
                <MiniWeatherIcon weatherId={item.weatherId} isNight={item.isNight} size={22} />
                <div className={styles.cardInfo}>
                  <span className={styles.cityName}>{item.city}</span>
                  <span className={styles.metaRow}>
                    <span>{item.country}</span>
                    <span>&bull;</span>
                    <span>{item.localTime}</span>
                    {tempDelta !== null && tempDelta !== 0 && (
                      <span
                        className={`${styles.deltaBadge} ${
                          tempDelta > 0 ? styles.deltaWarm : styles.deltaCool
                        }`}
                        title={
                          isId
                            ? `Selisih suhu terhadap ${currentCity}`
                            : `Temperature difference vs ${currentCity}`
                        }
                      >
                        {tempDelta > 0 ? `+${tempDelta}°` : `${tempDelta}°`}
                      </span>
                    )}
                  </span>
                </div>
                <span className={styles.tempVal}>
                  {item.temp !== null ? `${item.temp}${unitSym}` : '--'}
                </span>
              </button>

              <div className={styles.cardActions}>
                {!isActive && onCompareCity && (
                  <button
                    type="button"
                    className={styles.compareBtn}
                    onClick={() => onCompareCity(item.city)}
                    aria-label={
                      isId ? `Bandingkan dengan ${item.city}` : `Compare with ${item.city}`
                    }
                    title={isId ? `Bandingkan dengan ${item.city}` : `Compare with ${item.city}`}
                  >
                    <ArrowLeftRight size={12} />
                  </button>
                )}
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={() => onRemoveFavorite(item.city)}
                  aria-label={`${ui.watchlistManage} ${item.city}`}
                  title={ui.watchlistManage}
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
