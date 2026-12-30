'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Search,
  ArrowRightLeft,
  Wind,
  Droplets,
  CloudRain,
  Eye,
  Gauge,
  Cloud,
  Thermometer,
  Clock,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import {
  CurrentWeatherResponse,
  AirPollutionResponse,
  UnitType,
  GeocodingResult,
} from '@/types/weather';
import { Language, getTranslation } from '@/utils/i18n';
import {
  fetchCurrentWeather,
  fetchAirPollutionData,
  searchGeocoding,
  getCardinalDirection,
} from '@/utils/weatherUtils';
import { WeatherHeroArt } from './WeatherIcons';
import { useModalA11y } from '@/hooks/useModalA11y';

interface CityComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  primaryWeather: CurrentWeatherResponse;
  initialCompareCity?: string | null;
  unit: UnitType;
  lang?: Language;
  onApplyCity: (cityName: string) => void;
}

const PRESET_CITIES = ['Tokyo', 'Singapore', 'London', 'Surabaya', 'New York', 'Paris', 'Bali'];

export const CityComparisonModal: React.FC<CityComparisonModalProps> = ({
  isOpen,
  onClose,
  primaryWeather,
  initialCompareCity = null,
  unit,
  lang = 'id',
  onApplyCity,
}) => {
  const t = getTranslation(lang);
  const [city2Query, setCity2Query] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [city2Error, setCity2Error] = useState('');
  const [city2Weather, setCity2Weather] = useState<CurrentWeatherResponse | null>(null);
  const [city2Pollution, setCity2Pollution] = useState<AirPollutionResponse | null>(null);
  const [city1Pollution, setCity1Pollution] = useState<AirPollutionResponse | null>(null);
  const [isLoadingCity2, setIsLoadingCity2] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const searchControllerRef = useRef<AbortController | null>(null);
  const searchRequestRef = useRef(0);
  const isId = lang === 'id' || lang === 'ms';

  useModalA11y({ isOpen, onClose, containerRef: dialogRef });

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      searchControllerRef.current?.abort();
    };
  }, []);

  // Fetch City 1 pollution on open and load requested comparison city if passed
  useEffect(() => {
    if (isOpen && primaryWeather) {
      fetchAirPollutionData(primaryWeather.coord.lat, primaryWeather.coord.lon).then((data) => {
        setCity1Pollution(data);
      });
      if (
        initialCompareCity &&
        initialCompareCity.toLowerCase() !== city2Weather?.name?.toLowerCase()
      ) {
        void loadCity2Data(initialCompareCity);
      } else if (!city2Weather) {
        const fallbackCity =
          primaryWeather.name.toLowerCase() === 'tokyo' ? 'Singapore' : 'Tokyo';
        void loadCity2Data(fallbackCity);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, primaryWeather, initialCompareCity]);

  const loadCity2Data = async (cityName: string) => {
    setIsLoadingCity2(true);
    setCity2Error('');
    setShowSuggestions(false);
    try {
      const data = await fetchCurrentWeather({ city: cityName }, unit);
      const poll = await fetchAirPollutionData(data.coord.lat, data.coord.lon);
      setCity2Weather(data);
      setCity2Pollution(poll);
      setCity2Query(data.name);
    } catch (err) {
      setCity2Error(
        err instanceof Error
          ? err.message
          : lang === 'id'
            ? 'Gagal memuat cuaca kota pembanding.'
            : 'Could not load comparison weather.'
      );
    } finally {
      setIsLoadingCity2(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCity2Query(val);
    setSearchError('');

    if (debounceRef.current) clearTimeout(debounceRef.current);
    searchControllerRef.current?.abort();
    searchRequestRef.current += 1;
    if (val.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      const requestId = searchRequestRef.current;
      const controller = new AbortController();
      searchControllerRef.current = controller;
      try {
        const results = await searchGeocoding(val.trim(), controller.signal);
        if (requestId !== searchRequestRef.current) return;
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
        if (!results.length) {
          setSearchError(lang === 'id' ? 'Lokasi tidak ditemukan.' : 'No locations found.');
        }
      } catch (err) {
        if (controller.signal.aborted || requestId !== searchRequestRef.current) return;
        setSuggestions([]);
        setShowSuggestions(false);
        setSearchError(
          err instanceof Error
            ? err.message
            : lang === 'id'
              ? 'Pencarian lokasi gagal.'
              : 'Location search failed.'
        );
      }
    }, 300);
  };

  if (!isOpen) return null;

  const unitSymbol = unit === 'metric' ? '°C' : '°F';
  const speedUnit = unit === 'metric' ? 'km/j' : 'mph';

  const c1Temp = Math.round(primaryWeather.main.temp);
  const c2Temp = city2Weather ? Math.round(city2Weather.main.temp) : 0;
  const tempDiff = city2Weather ? Math.abs(c1Temp - c2Temp) : 0;

  // Comparison insight text
  let comparisonVerdict = '';
  if (city2Weather) {
    if (c1Temp > c2Temp) {
      comparisonVerdict = `${city2Weather.name} ${tempDiff}° ${t.cooler} ${t.city1Label.toLowerCase()} (${primaryWeather.name})`;
    } else if (c1Temp < c2Temp) {
      comparisonVerdict = `${city2Weather.name} ${tempDiff}° ${t.warmer} ${t.city1Label.toLowerCase()} (${primaryWeather.name})`;
    } else {
      comparisonVerdict = `${primaryWeather.name} & ${city2Weather.name} memiliki ${t.sameTemp} (${c1Temp}°)`;
    }
  }

  // Timezone difference
  const tzDiffHours = city2Weather
    ? Math.round((city2Weather.timezone - primaryWeather.timezone) / 3600)
    : 0;
  const tzText =
    tzDiffHours === 0
      ? isId
        ? 'Zona waktu sama'
        : 'Same time zone'
      : isId
        ? `${Math.abs(tzDiffHours)} jam ${tzDiffHours > 0 ? 'lebih cepat' : 'lebih lambat'}`
        : `${Math.abs(tzDiffHours)}h ${tzDiffHours > 0 ? 'ahead' : 'behind'}`;

  const c1Speed =
    unit === 'metric'
      ? Math.round(primaryWeather.wind.speed * 3.6)
      : Math.round(primaryWeather.wind.speed);
  const c2Speed = city2Weather
    ? unit === 'metric'
      ? Math.round(city2Weather.wind.speed * 3.6)
      : Math.round(city2Weather.wind.speed)
    : 0;

  const c1Aqi = city1Pollution?.list?.[0]?.main?.aqi ?? 2;
  const c2Aqi = city2Pollution?.list?.[0]?.main?.aqi ?? 2;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="glass-card modal-container comparison-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="comparison-modal-title"
        tabIndex={-1}
      >
        {/* Header */}
        <div className="modal-header">
          <div>
            <h3 className="modal-title" id="comparison-modal-title">{t.comparisonTitle}</h3>
            <span className="modal-subtitle">{t.comparisonSubtitle}</span>
          </div>
          <button
            className="modal-close-btn"
            onClick={onClose}
            title={t.closeComparison}
            aria-label={t.closeComparison}
            autoFocus
          >
            <X size={20} />
          </button>
        </div>

        {/* City 2 Search & Preset Chips */}
        <div className="compare-search-row">
          <div className="compare-input-wrap">
            <Search size={16} className="search-icon-small" />
            <input
              type="text"
              value={city2Query}
              onChange={handleInputChange}
              placeholder={t.searchCity2Placeholder}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              aria-label={t.searchCity2Placeholder}
              aria-autocomplete="list"
              aria-expanded={showSuggestions}
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="autocomplete-list compare-autocomplete" role="listbox">
                {suggestions.map((c, i) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected={false}
                    key={`${c.lat}-${c.lon}-${i}`}
                    className="autocomplete-item"
                    style={{ width: '100%', background: 'transparent', border: 'none', textAlign: 'left', color: 'inherit' }}
                    onClick={() => loadCity2Data(c.name)}
                  >
                    <span>
                      {c.name}, {c.country}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {searchError && (
            <p className="search-status compare-search-status" role="status">
              {searchError}
            </p>
          )}

          {/* Preset comparison chips */}
          <div className="compare-presets">
            {PRESET_CITIES.map((city) => (
              <button
                key={city}
                className={`preset-chip ${city2Weather?.name.toLowerCase() === city.toLowerCase() ? 'active' : ''}`}
                onClick={() => loadCity2Data(city)}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Verdict Banner + Head-to-Head Metric Summary */}
        {city2Weather && (
          <div className="compare-verdict-banner" style={{ flexWrap: 'wrap', gap: 10 }}>
            <Sparkles size={16} color="#facc15" />
            <span>{comparisonVerdict}</span>
            <span className="tz-badge">{tzText}</span>
            <span className="tz-badge" style={{ marginLeft: 'auto' }}>
              {c1Aqi < c2Aqi
                ? isId
                  ? `Udara lebih bersih: ${primaryWeather.name}`
                  : `Cleaner air: ${primaryWeather.name}`
                : c2Aqi < c1Aqi
                  ? isId
                    ? `Udara lebih bersih: ${city2Weather.name}`
                    : `Cleaner air: ${city2Weather.name}`
                  : isId
                    ? 'AQI setara'
                    : 'Equal AQI'}
            </span>
          </div>
        )}
        {city2Error && (
          <p className="compare-load-error" role="alert">
            {city2Error}
          </p>
        )}

        {/* Comparison Columns */}
        <div className="compare-grid">
          {/* Column 1: Primary City */}
          <div className="compare-card primary">
            <div className="compare-card-badge">{t.city1Label}</div>
            <h4 className="compare-city-name">
              {primaryWeather.name}, {primaryWeather.sys.country}
            </h4>

            <div className="compare-temp-row">
              <WeatherHeroArt
                weatherId={primaryWeather.weather[0].id}
                isNight={primaryWeather.weather[0].icon.endsWith('n')}
              />
              <div className="compare-temp-text">
                <span className="big-temp">
                  {c1Temp}
                  {unitSymbol}
                </span>
                <span className="sub-desc">
                  {t.descriptions[primaryWeather.weather[0].description.toLowerCase()] ||
                    primaryWeather.weather[0].description}
                </span>
              </div>
            </div>

            <div className="compare-metric-list">
              <div className="c-row">
                <span>{t.feelsLike}</span>
                <strong>{Math.round(primaryWeather.main.feels_like)}°</strong>
              </div>
              <div className="c-row">
                <span>
                  {t.tempHigh} / {t.tempLow}
                </span>
                <strong>
                  {Math.round(primaryWeather.main.temp_max)}° /{' '}
                  {Math.round(primaryWeather.main.temp_min)}°
                </strong>
              </div>
              <div className="c-row">
                <span>{t.humidity}</span>
                <strong>{primaryWeather.main.humidity}%</strong>
              </div>
              <div className="c-row">
                <span>{t.wind}</span>
                <strong>
                  {c1Speed} {speedUnit} ({getCardinalDirection(primaryWeather.wind.deg)})
                </strong>
              </div>
              <div className="c-row">
                <span>AQI</span>
                <strong className={`aqi-val aqi-${c1Aqi}`}>{t.aqiLevels[c1Aqi]}</strong>
              </div>
            </div>
          </div>

          {/* Column 2: Comparison City */}
          <div className="compare-card secondary">
            <div className="compare-card-badge">{t.city2Label}</div>
            {isLoadingCity2 ? (
              <div className="compare-loading">
                <p>{isId ? 'Memuat cuaca pembanding...' : 'Loading comparison weather...'}</p>
              </div>
            ) : city2Weather ? (
              <>
                <h4 className="compare-city-name">
                  {city2Weather.name}, {city2Weather.sys.country}
                </h4>

                <div className="compare-temp-row">
                  <WeatherHeroArt
                    weatherId={city2Weather.weather[0].id}
                    isNight={city2Weather.weather[0].icon.endsWith('n')}
                  />
                  <div className="compare-temp-text">
                    <span className="big-temp">
                      {c2Temp}
                      {unitSymbol}
                    </span>
                    <span className="sub-desc">
                      {t.descriptions[city2Weather.weather[0].description.toLowerCase()] ||
                        city2Weather.weather[0].description}
                    </span>
                  </div>
                </div>

                <div className="compare-metric-list">
                  <div className="c-row">
                    <span>{t.feelsLike}</span>
                    <strong>{Math.round(city2Weather.main.feels_like)}°</strong>
                  </div>
                  <div className="c-row">
                    <span>
                      {t.tempHigh} / {t.tempLow}
                    </span>
                    <strong>
                      {Math.round(city2Weather.main.temp_max)}° /{' '}
                      {Math.round(city2Weather.main.temp_min)}°
                    </strong>
                  </div>
                  <div className="c-row">
                    <span>{t.humidity}</span>
                    <strong>{city2Weather.main.humidity}%</strong>
                  </div>
                  <div className="c-row">
                    <span>{t.wind}</span>
                    <strong>
                      {c2Speed} {speedUnit} ({getCardinalDirection(city2Weather.wind.deg)})
                    </strong>
                  </div>
                  <div className="c-row">
                    <span>AQI</span>
                    <strong className={`aqi-val aqi-${c2Aqi}`}>{t.aqiLevels[c2Aqi]}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="apply-compare-btn"
                  onClick={() => {
                    onApplyCity(city2Weather.name);
                    onClose();
                  }}
                  title={
                    isId
                      ? 'Jadikan kota ini sebagai tampilan cuaca utama'
                      : 'Switch main dashboard to this city'
                  }
                >
                  <ExternalLink size={14} />{' '}
                  {isId ? `Tampilkan ${city2Weather.name}` : `Switch to ${city2Weather.name}`}
                </button>
              </>
            ) : (
              <div className="compare-empty">
                <p>{isId ? 'Cari kota pembanding di atas' : 'Search a comparison city above'}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
