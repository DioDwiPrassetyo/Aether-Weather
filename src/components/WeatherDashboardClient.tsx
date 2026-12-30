'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Radar,
  Plane,
  Briefcase,
  Compass,
  MapPin,
  Share2,
  ArrowLeftRight,
  ArrowUp,
  Activity,
  ShieldCheck,
} from 'lucide-react';
import {
  CurrentWeatherResponse,
  ForecastResponse,
  ForecastItem,
  AirPollutionResponse,
  UnitType,
  WeatherTheme,
  FavoriteLocation,
} from '@/types/weather';
import {
  fetchCurrentWeather,
  fetchForecastData,
  fetchHourlyForecast,
  interpolateHourlyForecast,
  fetchAirPollutionData,
  getThemeFromWeather,
  I18N,
} from '@/utils/weatherUtils';
import {
  Language,
  isSupportedLanguage,
  getLanguageMeta,
  getTranslation,
  countryCodeToLanguage,
  timezoneToCountryCode,
} from '@/utils/i18n';
import { getUiStrings } from '@/utils/uiLocales';
import {
  fetchMinutelyPrecipitation,
  fetchEnsembleForecast,
  fetchHealthAndUvTelemetry,
  fetchDaily7DayForecast,
  MinutelyNowcastResult,
  EnsembleForecastResult,
  HealthUvTelemetry,
  Daily7DayItem,
} from '@/utils/extendedWeatherApi';
import { WeatherCanvas } from '@/components/WeatherCanvas';
import { Header, RecentSearchItem } from '@/components/Header';
import { LiveWatchlistDrawer } from '@/components/LiveWatchlistDrawer';
import { HeroCard } from '@/components/HeroCard';
import { HourlyForecast } from '@/components/HourlyForecast';
import { MetricCards } from '@/components/MetricCards';
import { FiveDayForecast } from '@/components/FiveDayForecast';
import { ExtremeWeatherAlert } from '@/components/ExtremeWeatherAlert';
import { WeatherAdvisor } from '@/components/WeatherAdvisor';
import { WeatherChart } from '@/components/WeatherChart';
import { MultiModelEnsembleCard } from '@/components/MultiModelEnsembleCard';
import { HealthAllergyCard } from '@/components/HealthAllergyCard';
import { DashboardSkeleton } from '@/components/DashboardSkeleton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { ToastContainer, ToastMessage } from '@/components/Toast';
import { LifestyleIndexes } from '@/components/LifestyleIndexes';
import { AstronomyCard } from '@/components/AstronomyCard';
import { StickyWeatherPill } from '@/components/StickyWeatherPill';
import {
  DEFAULT_ALERT_PREFERENCES,
  isCachedWeatherSnapshot,
  matchesCachedWeather,
  parseAlertPreferences,
  WeatherAlertPreferences,
} from '@/utils/weatherRules';

export type StationSection = 'overview' | 'radar' | 'operational' | 'travel' | 'explore';

interface WeatherDashboardClientProps {
  section?: StationSection;
  initialCity?: string;
}

// Dynamically import heavy modals & subpage suites for faster first-load TTI
const SubpageLoadingCard = () => (
  <div
    className="glass-card surface-level-2"
    style={{
      minHeight: '220px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#94a3b8',
      fontSize: '0.84rem',
    }}
  >
    <span>Memuat modul telemetri...</span>
  </div>
);

const WeatherMap = dynamic(
  () => import('@/components/WeatherMap').then((mod) => mod.WeatherMap),
  {
    ssr: false,
    loading: () => (
      <div
        className="glass-card weather-map-card"
        style={{
          minHeight: '420px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'rgba(255, 255, 255, 0.7)',
        }}
      >
        <p>Memuat peta radar cuaca interaktif...</p>
      </div>
    ),
  }
);

const RouteWeatherPlanner = dynamic(
  () => import('@/components/RouteWeatherPlanner').then((mod) => mod.RouteWeatherPlanner),
  { loading: SubpageLoadingCard }
);

const EarthquakeMonitorCard = dynamic(
  () => import('@/components/EarthquakeMonitorCard').then((mod) => mod.EarthquakeMonitorCard),
  { loading: SubpageLoadingCard }
);

const DataExportBar = dynamic(
  () => import('@/components/DataExportBar').then((mod) => mod.DataExportBar)
);

const AtmosphericInsightsCard = dynamic(
  () => import('@/components/AtmosphericInsightsCard').then((mod) => mod.AtmosphericInsightsCard),
  { loading: SubpageLoadingCard }
);

const AdvancedAtmosphericSuite = dynamic(
  () => import('@/components/AdvancedAtmosphericSuite').then((mod) => mod.AdvancedAtmosphericSuite),
  { loading: SubpageLoadingCard }
);

const CommunityGrowthSuite = dynamic(
  () => import('@/components/CommunityGrowthSuite').then((mod) => mod.CommunityGrowthSuite),
  { loading: SubpageLoadingCard }
);

const CommandPalette = dynamic(
  () => import('@/components/CommandPalette').then((mod) => mod.CommandPalette),
  { ssr: false }
);

const HourlyDetailModal = dynamic(
  () => import('@/components/HourlyDetailModal').then((mod) => mod.HourlyDetailModal),
  { ssr: false }
);

const CityComparisonModal = dynamic(
  () => import('@/components/CityComparisonModal').then((mod) => mod.CityComparisonModal),
  { ssr: false }
);

const ShareWeatherModal = dynamic(
  () => import('@/components/ShareWeatherModal').then((mod) => mod.ShareWeatherModal),
  { ssr: false }
);

const STORAGE_KEYS = {
  UNIT: 'aether_next_unit',
  LANG: 'aether_next_lang',
  LANG_MODE: 'aether_next_lang_mode',
  DETECTED_COUNTRY: 'aether_detected_country',
  BATTERY_SAVER: 'aether_battery_saver',
  APPEARANCE: 'aether_appearance_mode',
  FAVORITES: 'aether_next_favorites',
  RECENTS: 'aether_next_recents',
  LAST_CITY: 'aether_next_last_city',
  CACHED_WEATHER: 'aether_cached_weather_snapshot',
  ALERT_PREFERENCES: 'aether_alert_preferences',
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function WeatherDashboardClient({
  section,
  initialCity: initialCityProp,
}: WeatherDashboardClientProps) {
  const pathname = usePathname();

  const activeSection: StationSection = React.useMemo(() => {
    if (section) return section;
    if (pathname?.startsWith('/radar')) return 'radar';
    if (pathname?.startsWith('/operational')) return 'operational';
    if (pathname?.startsWith('/travel')) return 'travel';
    if (pathname?.startsWith('/explore')) return 'explore';
    return 'overview';
  }, [section, pathname]);

  const [unit, setUnit] = useState<UnitType>('metric');
  const [lang, setLang] = useState<Language>('id');
  const [theme, setTheme] = useState<WeatherTheme>('siang');
  const [appearance, setAppearance] = useState<'dark' | 'light'>('dark');
  const [batterySaver, setBatterySaver] = useState<boolean>(false);
  const [overviewAdvisoryTab, setOverviewAdvisoryTab] = useState<'indexes' | 'advisor'>('indexes');
  const [currentWeather, setCurrentWeather] = useState<CurrentWeatherResponse | null>(null);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [hourlyItems, setHourlyItems] = useState<ForecastItem[]>([]);
  const [airPollution, setAirPollution] = useState<AirPollutionResponse | null>(null);
  const [nowcast, setNowcast] = useState<MinutelyNowcastResult | null>(null);
  const [ensemble, setEnsemble] = useState<EnsembleForecastResult | null>(null);
  const [healthTelemetry, setHealthTelemetry] = useState<HealthUvTelemetry | null>(null);
  const [daily7Day, setDaily7Day] = useState<Daily7DayItem[]>([]);
  const [isExtendedLoading, setIsExtendedLoading] = useState<boolean>(true);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(null);
  const [compareTargetCity, setCompareTargetCity] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<FavoriteLocation[]>([]);
  const [recentSearches, setRecentSearches] = useState<RecentSearchItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [alertPreferences, setAlertPreferences] = useState<WeatherAlertPreferences>(
    DEFAULT_ALERT_PREFERENCES
  );
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const unitRef = useRef<UnitType>('metric');
  const langRef = useRef<Language>('id');
  const requestIdRef = useRef(0);
  const initialCityPropRef = useRef<string | undefined>(initialCityProp);
  const lastHandledRouteCityRef = useRef<string | undefined>(initialCityProp);
  initialCityPropRef.current = initialCityProp;

  // Modals, Command Palette & Preview state
  const [selectedHourlyIndex, setSelectedHourlyIndex] = useState<number | null>(null);
  const [isComparisonOpen, setIsComparisonOpen] = useState<boolean>(false);
  const [isShareOpen, setIsShareOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [previewWeather, setPreviewWeather] = useState<{
    weatherId: number;
    windSpeed: number;
    isNight: boolean;
  } | null>(null);

  const addToast = useCallback((message: string, type: 'info' | 'success' | 'error' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  // Push to recent searches list (max 6 items, deduplicated)
  const addRecentSearch = useCallback((item: RecentSearchItem) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (r) => r.name.toLowerCase() !== item.name.toLowerCase()
      );
      const updated = [item, ...filtered].slice(0, 6);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.RECENTS, JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  const handleRemoveRecent = (name: string) => {
    setRecentSearches((prev) => {
      const updated = prev.filter((r) => r.name.toLowerCase() !== name.toLowerCase());
      localStorage.setItem(STORAGE_KEYS.RECENTS, JSON.stringify(updated));
      return updated;
    });
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem(STORAGE_KEYS.RECENTS);
    addToast(getUiStrings(langRef.current).historyCleared, 'info');
  };

  const loadWeatherData = useCallback(
    async (
      target: { city?: string; lat?: number; lon?: number },
      selectedUnit = unitRef.current,
      options?: { silentToast?: boolean; backgroundRefresh?: boolean }
    ) => {
      const requestId = ++requestIdRef.current;
      if (!options?.backgroundRefresh) {
        setIsLoading(true);
      }
      setIsOffline(false);
      try {
        const current = await fetchCurrentWeather(target, selectedUnit);
        const [forecastRes, pollutionRes, hourlyRes] = await Promise.all([
          fetchForecastData(current.coord.lat, current.coord.lon, selectedUnit),
          fetchAirPollutionData(current.coord.lat, current.coord.lon),
          fetchHourlyForecast(current.coord.lat, current.coord.lon, selectedUnit, current),
        ]);
        if (requestId !== requestIdRef.current) return;

        setCurrentWeather(current);
        setForecast(forecastRes);
        const resolvedHourly =
          hourlyRes.length > 0
            ? hourlyRes
            : interpolateHourlyForecast(current, forecastRes.list, 24);
        setHourlyItems(resolvedHourly);
        setAirPollution(pollutionRes);
        setLastUpdatedAt(Date.now());

        const nowUtc = Date.now() + new Date().getTimezoneOffset() * 60000;
        const cityTime = new Date(nowUtc + current.timezone * 1000);
        const localHour = cityTime.getHours();
        const isNight = current.weather[0].icon.endsWith('n');
        const autoTheme = getThemeFromWeather(current.weather[0].id, isNight, localHour);
        setTheme(autoTheme);

        if (typeof window !== 'undefined') {
          document.body.setAttribute('data-theme', autoTheme);
          localStorage.setItem(STORAGE_KEYS.LAST_CITY, current.name);

          try {
            const url = new URL(window.location.href);
            if (url.pathname.startsWith('/city/')) {
              const nextSlug = current.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
              if (nextSlug) {
                url.pathname = `/city/${nextSlug}`;
                url.searchParams.delete('city');
                window.history.replaceState({}, '', url.toString());
              }
            } else {
              url.searchParams.set('city', current.name);
              window.history.replaceState({}, '', url.toString());
            }
          } catch {}

          localStorage.setItem(
            STORAGE_KEYS.CACHED_WEATHER,
            JSON.stringify({
              current,
              forecast: forecastRes,
              pollution: pollutionRes,
              theme: autoTheme,
              savedAt: Date.now(),
              requestedCity: target.city,
            })
          );
        }

        addRecentSearch({
          name: current.name,
          country: current.sys.country,
          lat: current.coord.lat,
          lon: current.coord.lon,
        });

        if (!options?.silentToast) {
          addToast(getUiStrings(langRef.current).weatherUpdated(current.name), 'success');
        }
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;
        if (typeof window !== 'undefined') {
          const cached = localStorage.getItem(STORAGE_KEYS.CACHED_WEATHER);
          if (cached) {
            try {
              const data: unknown = JSON.parse(cached);
              if (isCachedWeatherSnapshot(data) && matchesCachedWeather(data, target)) {
                setCurrentWeather(data.current);
                setForecast(data.forecast);
                setHourlyItems(interpolateHourlyForecast(data.current, data.forecast.list, 24));
                setAirPollution(data.pollution);
                setTheme(data.theme);
                document.body.setAttribute('data-theme', data.theme);
                setIsOffline(true);
                return;
              }
            } catch {
              localStorage.removeItem(STORAGE_KEYS.CACHED_WEATHER);
            }
          }
        }

        const errMsg = err instanceof Error ? err.message : 'Gagal memuat data cuaca.';
        addToast(errMsg, 'error');
      } finally {
        if (requestId === requestIdRef.current) setIsLoading(false);
      }
    },
    [addToast, addRecentSearch]
  );

  const applyLanguage = useCallback((nextLang: Language) => {
    langRef.current = nextLang;
    I18N.setLanguage(nextLang);
    setLang(nextLang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = nextLang;
      document.documentElement.dir = getLanguageMeta(nextLang).dir || 'ltr';
    }
  }, []);

  const detectVisitorIpLocale = useCallback(async () => {
    if (typeof window === 'undefined') return;
    try {
      let countryCode = '';
      let detectedLang: Language | null = null;

      // 1. Check Server Edge / GeoIP Endpoint (/api/geo-locale)
      try {
        const res = await fetch('/api/geo-locale', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data?.countryCode && typeof data.countryCode === 'string') {
            countryCode = data.countryCode.toUpperCase();
          }
          if (isSupportedLanguage(data?.lang)) {
            detectedLang = data.lang;
          }
        }
      } catch {}

      // 2. If server didn't resolve a country code (e.g. localhost without internet proxy), query client GeoJS directly
      if (!countryCode) {
        try {
          const clientGeoRes = await fetch('https://get.geojs.io/v1/ip/geo.json', {
            cache: 'no-store',
          });
          if (clientGeoRes.ok) {
            const clientGeo = await clientGeoRes.json();
            if (clientGeo?.country_code && typeof clientGeo.country_code === 'string') {
              countryCode = clientGeo.country_code.toUpperCase().trim();
            }
          }
        } catch {}
      }

      // 3. Fallback to Timezone -> Country Code if IP lookup is blocked by adblocker/firewall
      if (!countryCode) {
        try {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
          const tzCountry = timezoneToCountryCode(tz);
          if (tzCountry) countryCode = tzCountry;
        } catch {}
      }

      if (countryCode) {
        localStorage.setItem(STORAGE_KEYS.DETECTED_COUNTRY, countryCode);
      }

      const resolvedLang = countryCode
        ? countryCodeToLanguage(countryCode, navigator.language)
        : detectedLang || countryCodeToLanguage(null, navigator.language);

      const currentMode = localStorage.getItem(STORAGE_KEYS.LANG_MODE);
      if (currentMode !== 'manual') {
        applyLanguage(resolvedLang);
        localStorage.setItem(STORAGE_KEYS.LANG, resolvedLang);
      }
    } catch {}
  }, [applyLanguage]);

  // Initialize from LocalStorage + Automatic Silent IP Country Language Detection
  useEffect(() => {
    const storedUnit = localStorage.getItem(STORAGE_KEYS.UNIT);
    const savedUnit: UnitType = storedUnit === 'imperial' ? 'imperial' : 'metric';
    const storedLangMode = localStorage.getItem(STORAGE_KEYS.LANG_MODE);
    const isManualLang = storedLangMode === 'manual';
    const rawLang = localStorage.getItem(STORAGE_KEYS.LANG);
    const cachedCountry = localStorage.getItem(STORAGE_KEYS.DETECTED_COUNTRY);

    let initialLang: Language = 'id';
    if (isManualLang && isSupportedLanguage(rawLang)) {
      initialLang = rawLang;
    } else if (cachedCountry) {
      initialLang = countryCodeToLanguage(
        cachedCountry,
        typeof navigator !== 'undefined' ? navigator.language : 'id'
      );
    } else if (isSupportedLanguage(rawLang)) {
      initialLang = rawLang;
    } else if (typeof window !== 'undefined') {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const tzCountry = timezoneToCountryCode(tz);
      initialLang = countryCodeToLanguage(tzCountry, navigator.language);
    }

    let savedAlertPreferences = DEFAULT_ALERT_PREFERENCES;
    try {
      savedAlertPreferences = parseAlertPreferences(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.ALERT_PREFERENCES) || 'null')
      );
    } catch {}

    let savedFavorites: FavoriteLocation[] = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || '[]');
      if (Array.isArray(parsed)) savedFavorites = parsed;
    } catch {}

    let savedRecents: RecentSearchItem[] = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECENTS) || '[]');
      if (Array.isArray(parsed)) savedRecents = parsed;
    } catch {}

    let initialCity = initialCityPropRef.current?.trim() || 'Jakarta';
    if (!initialCityPropRef.current && typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const queryCity = urlParams.get('city');
      if (queryCity && queryCity.trim()) {
        initialCity = queryCity.trim();
      } else {
        initialCity = localStorage.getItem(STORAGE_KEYS.LAST_CITY) || 'Jakarta';
      }
    }

    setUnit(savedUnit);
    applyLanguage(initialLang);
    unitRef.current = savedUnit;
    setAlertPreferences(savedAlertPreferences);
    setFavorites(savedFavorites);
    setRecentSearches(savedRecents);

    // Trigger IP Geolocation Language Detection in parallel
    void detectVisitorIpLocale();

    if (typeof navigator !== 'undefined') {
      setIsOffline(!navigator.onLine);
    }

    // Instant Hydration Check: if we navigated between pages and have a recent snapshot, hydrate immediately!
    let hydratedFromCache = false;
    try {
      const rawCache = localStorage.getItem(STORAGE_KEYS.CACHED_WEATHER);
      if (rawCache) {
        const parsedCache: unknown = JSON.parse(rawCache);
        if (
          isCachedWeatherSnapshot(parsedCache) &&
          matchesCachedWeather(parsedCache, { city: initialCity })
        ) {
          setCurrentWeather(parsedCache.current);
          setForecast(parsedCache.forecast);
          setHourlyItems(
            interpolateHourlyForecast(parsedCache.current, parsedCache.forecast.list, 24)
          );
          setAirPollution(parsedCache.pollution);
          setTheme(parsedCache.theme);
          document.body.setAttribute('data-theme', parsedCache.theme);
          setIsLoading(false);
          hydratedFromCache = Date.now() - parsedCache.savedAt < 8 * 60 * 1000;
        }
      }
    } catch {}

    if (!hydratedFromCache) {
      void loadWeatherData({ city: initialCity }, savedUnit, { silentToast: true });
    } else {
      // Refresh hourly curve quietly in background without showing skeleton
      void loadWeatherData({ city: initialCity }, savedUnit, {
        silentToast: true,
        backgroundRefresh: true,
      });
    }

    const savedBatterySaver = localStorage.getItem(STORAGE_KEYS.BATTERY_SAVER) === 'true';
    setBatterySaver(savedBatterySaver);
    document.documentElement.setAttribute(
      'data-reduced-motion',
      savedBatterySaver ? 'true' : 'false'
    );

    const savedAppearance =
      localStorage.getItem(STORAGE_KEYS.APPEARANCE) === 'light' ? 'light' : 'dark';
    setAppearance(savedAppearance);
    document.documentElement.setAttribute('data-appearance', savedAppearance);

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const handleCmdK = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((open) => !open);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('keydown', handleCmdK);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('keydown', handleCmdK);
    };
  }, [loadWeatherData, applyLanguage, detectVisitorIpLocale]);

  // Sync city cleanly when navigating to a /city/[slug] route inside the persistent shell
  useEffect(() => {
    const nextRouteCity = initialCityProp?.trim();
    if (!nextRouteCity) {
      lastHandledRouteCityRef.current = undefined;
      return;
    }
    if (lastHandledRouteCityRef.current?.toLowerCase() === nextRouteCity.toLowerCase()) return;
    lastHandledRouteCityRef.current = nextRouteCity;
    if (currentWeather?.name?.toLowerCase() === nextRouteCity.toLowerCase()) return;
    void loadWeatherData({ city: nextRouteCity }, unitRef.current, { silentToast: true });
  }, [initialCityProp, currentWeather?.name, loadWeatherData]);

  // Fetch Extended Telemetry (15m Nowcast, Multi-Model Ensemble, Actual UV & Health/Pollen/WBGT) asynchronously
  useEffect(() => {
    if (!currentWeather) return;
    const controller = new AbortController();
    setIsExtendedLoading(true);
    const { lat, lon } = currentWeather.coord;
    const tempC =
      unit === 'imperial'
        ? ((currentWeather.main.temp - 32) * 5) / 9
        : currentWeather.main.temp;
    const windMs =
      unit === 'imperial'
        ? currentWeather.wind.speed * 0.44704
        : currentWeather.wind.speed;

    void Promise.all([
      fetchMinutelyPrecipitation(lat, lon, currentWeather.timezone, controller.signal),
      fetchEnsembleForecast(lat, lon, unit, currentWeather.timezone, controller.signal),
      fetchHealthAndUvTelemetry(
        lat,
        lon,
        currentWeather.timezone,
        tempC,
        currentWeather.main.humidity,
        windMs,
        currentWeather.main.pressure,
        controller.signal
      ),
      fetchDaily7DayForecast(lat, lon, unit, controller.signal),
    ])
      .then(([nc, ens, health, d7]) => {
        if (controller.signal.aborted) return;
        setNowcast(nc);
        setEnsemble(ens);
        setHealthTelemetry(health);
        setDaily7Day(d7);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsExtendedLoading(false);
      });

    return () => controller.abort();
  }, [
    currentWeather?.coord.lat,
    currentWeather?.coord.lon,
    currentWeather?.timezone,
    currentWeather?.main.temp,
    currentWeather?.main.humidity,
    currentWeather?.main.pressure,
    currentWeather?.wind.speed,
    unit,
  ]);

  // Silent 10-minute background auto-refresh when tab is visible & online
  useEffect(() => {
    if (!currentWeather || isOffline) return;
    const { lat, lon } = currentWeather.coord;
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        void loadWeatherData({ lat, lon }, unitRef.current, {
          silentToast: true,
          backgroundRefresh: true,
        });
      }
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [currentWeather?.coord.lat, currentWeather?.coord.lon, isOffline, loadWeatherData]);

  const handleToggleBatterySaver = () => {
    setBatterySaver((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEYS.BATTERY_SAVER, next ? 'true' : 'false');
      document.documentElement.setAttribute('data-reduced-motion', next ? 'true' : 'false');
      return next;
    });
  };

  const handleToggleAppearance = () => {
    setAppearance((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem(STORAGE_KEYS.APPEARANCE, next);
      document.documentElement.setAttribute('data-appearance', next);
      return next;
    });
  };

  const handleInstallPwa = async () => {
    if (!deferredInstallPrompt) return;
    try {
      await deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
    } catch {}
    setDeferredInstallPrompt(null);
  };

  const handleUnitChange = (newUnit: UnitType) => {
    if (newUnit === unit) return;
    unitRef.current = newUnit;
    setUnit(newUnit);
    localStorage.setItem(STORAGE_KEYS.UNIT, newUnit);
    if (currentWeather) {
      void loadWeatherData(
        { lat: currentWeather.coord.lat, lon: currentWeather.coord.lon },
        newUnit
      );
    }
  };

  const handleLangChange = (newLang: Language) => {
    localStorage.setItem(STORAGE_KEYS.LANG_MODE, 'manual');
    localStorage.setItem(STORAGE_KEYS.LANG, newLang);
    applyLanguage(newLang);
    const meta = getLanguageMeta(newLang);
    addToast(`${meta.flag} ${meta.nativeName}`, 'info');
  };

  const handleAlertPreferencesChange = (preferences: WeatherAlertPreferences) => {
    const normalized = parseAlertPreferences(preferences);
    setAlertPreferences(normalized);
    localStorage.setItem(STORAGE_KEYS.ALERT_PREFERENCES, JSON.stringify(normalized));
  };

  const handleToggleFavorite = () => {
    if (!currentWeather) return;
    const exists = favorites.some(
      (f) => f.city.toLowerCase() === currentWeather.name.toLowerCase()
    );

    let updated: FavoriteLocation[];
    if (exists) {
      updated = favorites.filter(
        (f) => f.city.toLowerCase() !== currentWeather.name.toLowerCase()
      );
      addToast(getUiStrings(langRef.current).favoriteRemoved(currentWeather.name), 'info');
    } else {
      updated = [
        ...favorites,
        {
          city: currentWeather.name,
          country: currentWeather.sys.country,
          lat: currentWeather.coord.lat,
          lon: currentWeather.coord.lon,
        },
      ];
      addToast(getUiStrings(langRef.current).favoriteAdded(currentWeather.name), 'success');
    }

    setFavorites(updated);
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
  };

  const handleRemoveFavorite = (cityName: string) => {
    const updated = favorites.filter((f) => f.city.toLowerCase() !== cityName.toLowerCase());
    setFavorites(updated);
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
    addToast(getUiStrings(langRef.current).favoriteRemoved(cityName), 'info');
  };

  const isCurrentFavorite = Boolean(
    currentWeather &&
      favorites.some((f) => f.city.toLowerCase() === currentWeather.name.toLowerCase())
  );

  const effectiveWeatherId = previewWeather
    ? previewWeather.weatherId
    : currentWeather?.weather[0]?.id;
  const effectiveWindSpeed = previewWeather
    ? previewWeather.windSpeed
    : currentWeather?.wind?.speed;
  const effectiveIsNight = previewWeather
    ? previewWeather.isNight
    : currentWeather
      ? currentWeather.weather[0].icon.endsWith('n')
      : false;
  const effectiveTheme: WeatherTheme = previewWeather
    ? getThemeFromWeather(previewWeather.weatherId, previewWeather.isNight)
    : theme;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.body.setAttribute('data-theme', effectiveTheme);
    }
  }, [effectiveTheme]);

  const t = getTranslation(lang);
  const ui = getUiStrings(lang);

  const cityQuerySuffix = currentWeather?.name
    ? `?city=${encodeURIComponent(currentWeather.name)}`
    : '';

  const navItems: {
    id: StationSection;
    href: string;
    label: string;
    shortLabel: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'overview',
      href: `/${cityQuerySuffix}`,
      label: t.navOverview,
      shortLabel: t.navOverviewShort,
      desc: t.navOverviewDesc,
      icon: <LayoutDashboard size={15} />,
    },
    {
      id: 'radar',
      href: `/radar${cityQuerySuffix}`,
      label: t.navRadar,
      shortLabel: t.navRadarShort,
      desc: t.navRadarDesc,
      icon: <Radar size={15} />,
    },
    {
      id: 'operational',
      href: `/operational${cityQuerySuffix}`,
      label: t.navOperational,
      shortLabel: t.navOperationalShort,
      desc: t.navOperationalDesc,
      icon: <Plane size={15} />,
    },
    {
      id: 'travel',
      href: `/travel${cityQuerySuffix}`,
      label: t.navTravel,
      shortLabel: t.navTravelShort,
      desc: t.navTravelDesc,
      icon: <Briefcase size={15} />,
    },
    {
      id: 'explore',
      href: `/explore${cityQuerySuffix}`,
      label: t.navExplore,
      shortLabel: t.navExploreShort,
      desc: t.navExploreDesc,
      icon: <Compass size={15} />,
    },
  ];

  const activeNavMeta = navItems.find((n) => n.id === activeSection) || navItems[0];
  const navLinksRef = useRef<HTMLDivElement | null>(null);
  const [navPillStyle, setNavPillStyle] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  // Measure active desktop nav tab for smooth sliding indicator pill
  useEffect(() => {
    const updateIndicator = () => {
      const container = navLinksRef.current;
      if (!container) return;
      const activeEl = container.querySelector<HTMLElement>('.station-nav-link.active');
      if (!activeEl) return;
      setNavPillStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        ready: true,
      });
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeSection, lang]);

  // Keep browser tab title synced live with active city, temperature, unit, language & page
  useEffect(() => {
    if (typeof document === 'undefined' || !currentWeather) return;
    const tempStr = `${Math.round(currentWeather.main.temp)}°${unit === 'metric' ? 'C' : 'F'}`;
    if (activeSection === 'overview') {
      document.title = `${currentWeather.name} (${tempStr}) — WeatherAether`;
    } else {
      document.title = `${currentWeather.name} (${tempStr}) • ${activeNavMeta.label} — WeatherAether`;
    }
  }, [currentWeather, unit, activeSection, activeNavMeta.label]);

  return (
    <>
      <WeatherCanvas
        theme={effectiveTheme}
        isNight={effectiveIsNight}
        weatherId={effectiveWeatherId}
        windSpeed={effectiveWindSpeed}
        reducedMotion={batterySaver}
      />
      <div className="ambient-glow"></div>

      <div className="app-layout">
        {/* Navigation & Search Header */}
        <Header
          unit={unit}
          onUnitChange={handleUnitChange}
          lang={lang}
          onLangChange={handleLangChange}
          alertPreferences={alertPreferences}
          onAlertPreferencesChange={handleAlertPreferencesChange}
          onSearch={(city) => void loadWeatherData({ city })}
          onCoordsSearch={(lat, lon) => void loadWeatherData({ lat, lon })}
          onRefresh={() => {
            if (currentWeather) {
              void loadWeatherData({
                lat: currentWeather.coord.lat,
                lon: currentWeather.coord.lon,
              });
            }
          }}
          isFavorite={isCurrentFavorite}
          onToggleFavorite={handleToggleFavorite}
          isLoading={isLoading}
          recentSearches={recentSearches}
          onSelectRecent={(item) => void loadWeatherData({ lat: item.lat, lon: item.lon })}
          onRemoveRecent={handleRemoveRecent}
          onClearRecent={handleClearRecent}
          onOpenComparison={() => {
            setCompareTargetCity(null);
            setIsComparisonOpen(true);
          }}
          onOpenShare={() => setIsShareOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          appearance={appearance}
          onToggleAppearance={handleToggleAppearance}
          batterySaver={batterySaver}
          onToggleBatterySaver={handleToggleBatterySaver}
          lastUpdatedAt={lastUpdatedAt}
          canInstallPwa={Boolean(deferredInstallPrompt)}
          onInstallPwa={() => void handleInstallPwa()}
          onShowToast={addToast}
          weatherId={effectiveWeatherId}
          isNight={effectiveIsNight}
          windSpeedKmh={
            effectiveWindSpeed !== undefined
              ? unit === 'metric'
                ? effectiveWindSpeed * 3.6
                : effectiveWindSpeed * 1.609
              : 10
          }
        />

        {/* MULTI-PAGE NAVIGATION BAR (Desktop Top Pill Bar; Mobile Uses Ergonomic Bottom Tab Bar) */}
        <nav className="glass-card station-page-nav" aria-label="Main Navigation">
          <div className="station-nav-links" ref={navLinksRef}>
            {navPillStyle.ready && (
              <span
                className="station-nav-sliding-pill"
                aria-hidden="true"
                style={{
                  transform: `translateX(${navPillStyle.left}px)`,
                  width: `${navPillStyle.width}px`,
                }}
              />
            )}
            {navItems.map((item) => {
              const isActive = item.id === activeSection;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`station-nav-link ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="station-nav-icon">{item.icon}</span>
                  <span className="station-nav-label station-nav-label-full">
                    {item.label}
                  </span>
                  <span className="station-nav-label station-nav-label-short">
                    {item.shortLabel}
                  </span>
                </Link>
              );
            })}
          </div>

          {currentWeather && (
            <div className="station-nav-city-status">
              <MapPin size={13} color="#38bdf8" />
              <span className="station-nav-city-name">
                {currentWeather.name}, {currentWeather.sys.country}
              </span>
              <strong className="station-nav-city-temp">
                {Math.round(currentWeather.main.temp)}°{unit === 'metric' ? 'C' : 'F'}
              </strong>
              <span className="station-nav-city-cond">
                {I18N.translate(currentWeather.weather[0]?.description || '', lang)}
              </span>
            </div>
          )}
        </nav>

        {/* Live Multi-City Watchlist Strip (Shown cleanly when user has pinned favorites) */}
        <LiveWatchlistDrawer
          favorites={favorites}
          currentCity={currentWeather?.name || ''}
          currentTemp={currentWeather?.main.temp}
          isCurrentPinned={isCurrentFavorite}
          unit={unit}
          lang={lang}
          onSelectCity={(city, lat, lon) => {
            if (lat !== undefined && lon !== undefined) {
              void loadWeatherData({ lat, lon });
            } else {
              void loadWeatherData({ city });
            }
          }}
          onCompareCity={(cityName) => {
            setCompareTargetCity(cityName);
            setIsComparisonOpen(true);
          }}
          onPinCurrent={handleToggleFavorite}
          onRemoveFavorite={handleRemoveFavorite}
        />

        {/* Extreme Weather Alert Banner (Visible across all sections when hazards exist) */}
        {currentWeather && (
          <ExtremeWeatherAlert
            current={currentWeather}
            pollution={airPollution}
            forecast={forecast}
            unit={unit}
            lang={lang}
            preferences={alertPreferences}
          />
        )}

        {/* Contextual Sub-Page Header Banner (Shown on /radar, /operational, /travel, /explore) */}
        {currentWeather && activeSection !== 'overview' && (
          <div className="glass-card station-subpage-banner">
            <div className="subpage-banner-left">
              <div className="subpage-icon-orb">{activeNavMeta.icon}</div>
              <div className="subpage-banner-text">
                <div className="subpage-eyebrow">
                  <span>{activeNavMeta.label}</span>
                  <span>&bull;</span>
                  <span>
                    {currentWeather.name}, {currentWeather.sys.country}
                  </span>
                  <strong className="subpage-eyebrow-temp">
                    {Math.round(currentWeather.main.temp)}°{unit === 'metric' ? 'C' : 'F'}
                  </strong>
                </div>
                <h2 className="subpage-heading">{activeNavMeta.desc}</h2>
              </div>
            </div>

            <div className="subpage-banner-right">
              <button
                type="button"
                className="subpage-action-btn"
                onClick={() => setIsComparisonOpen(true)}
                title={t.compareButton}
              >
                <ArrowLeftRight size={14} />
                <span>{t.compareButton}</span>
              </button>
              <button
                type="button"
                className="subpage-action-btn primary"
                onClick={() => setIsShareOpen(true)}
                title={t.shareWeather}
              >
                <Share2 size={14} />
                <span>{t.shareWeather}</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area by Active Page */}
        <main
          key={`${activeSection}-${currentWeather?.id ?? 'init'}`}
          className={`${activeSection === 'overview' ? 'dashboard' : 'station-single-page'} page-transition-reveal`}
          id="weather-dashboard"
        >
          {isLoading && !currentWeather && (
            <DashboardSkeleton label={ui.loadingTelemetry} />
          )}

          {currentWeather && (
            <>
              {/* ===============================================================
                  PAGE 1: OVERVIEW DASHBOARD (/) — BALANCED ZERO-GAP GRID
                 =============================================================== */}
              {activeSection === 'overview' && (
                <>
                  <section className="column-left">
                    <HeroCard
                      weather={currentWeather}
                      hourlyItems={
                        hourlyItems.length > 0 ? hourlyItems : forecast ? forecast.list : []
                      }
                      nowcast={nowcast}
                      unit={unit}
                      lang={lang}
                      onOpenShare={() => setIsShareOpen(true)}
                      isOffline={isOffline}
                      onPreviewWeatherChange={setPreviewWeather}
                    />
                    {forecast && (
                      <>
                        <HourlyForecast
                          items={hourlyItems.length > 0 ? hourlyItems : forecast.list}
                          timezoneOffset={currentWeather.timezone}
                          onSelectHour={(idx) => setSelectedHourlyIndex(idx)}
                          unit={unit}
                          lang={lang}
                        />
                        <WeatherChart
                          items={hourlyItems.length > 0 ? hourlyItems : forecast.list}
                          timezoneOffset={currentWeather.timezone}
                          unit={unit}
                          lang={lang}
                          onSelectHour={(idx) => setSelectedHourlyIndex(idx)}
                        />
                      </>
                    )}
                  </section>

                  <section className="column-right">
                    <MetricCards
                      current={currentWeather}
                      pollution={airPollution}
                      forecast={forecast}
                      actualUvIndex={healthTelemetry?.uvIndex ?? null}
                      barometricDelta6h={healthTelemetry?.barometric.delta6hHpa ?? null}
                      unit={unit}
                      lang={lang}
                    />
                    <HealthAllergyCard
                      telemetry={healthTelemetry}
                      unit={unit}
                      lang={lang}
                      isLoading={isExtendedLoading}
                    />
                    <MultiModelEnsembleCard
                      ensemble={ensemble}
                      unit={unit}
                      lang={lang}
                      isLoading={isExtendedLoading}
                    />
                  </section>

                  {/* Full-Width Balanced Row: Astronomy + Unified Activity & Gear Hub (Natural Equal Height) */}
                  <div className="overview-balanced-row">
                    <AstronomyCard
                      sunrise={currentWeather.sys.sunrise}
                      sunset={currentWeather.sys.sunset}
                      timezone={currentWeather.timezone}
                      lang={lang}
                    />
                    <div className="overview-advisory-hub">
                      <div
                        className="overview-advisory-switcher"
                        role="tablist"
                        aria-label={
                          lang === 'id' || lang === 'ms'
                            ? 'Mode Panduan Aktivitas'
                            : 'Activity Guidance Mode'
                        }
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={overviewAdvisoryTab === 'indexes'}
                          className={`overview-adv-tab ${overviewAdvisoryTab === 'indexes' ? 'active' : ''}`}
                          onClick={() => setOverviewAdvisoryTab('indexes')}
                        >
                          <Activity size={14} aria-hidden="true" />
                          <span>
                            {lang === 'id' || lang === 'ms'
                              ? 'Indeks Aktivitas'
                              : 'Activity Indexes'}
                          </span>
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={overviewAdvisoryTab === 'advisor'}
                          className={`overview-adv-tab ${overviewAdvisoryTab === 'advisor' ? 'active' : ''}`}
                          onClick={() => setOverviewAdvisoryTab('advisor')}
                        >
                          <ShieldCheck size={14} aria-hidden="true" />
                          <span>
                            {lang === 'id' || lang === 'ms'
                              ? 'Checklist & Panduan'
                              : 'Gear & Advisory'}
                          </span>
                        </button>
                      </div>

                      {overviewAdvisoryTab === 'indexes' ? (
                        <LifestyleIndexes
                          current={currentWeather}
                          pollution={airPollution}
                          forecast={forecast}
                          unit={unit}
                          lang={lang}
                        />
                      ) : (
                        <WeatherAdvisor
                          current={currentWeather}
                          pollution={airPollution}
                          forecast={forecast}
                          unit={unit}
                          lang={lang}
                        />
                      )}
                    </div>
                  </div>

                  {forecast && (
                    <FiveDayForecast
                      items={forecast.list}
                      daily7Day={daily7Day}
                      timezoneOffset={currentWeather.timezone}
                      currentTemp={currentWeather.main.temp}
                      unit={unit}
                      lang={lang}
                    />
                  )}
                </>
              )}

              {/* ===============================================================
                  PAGE 2: DOPPLER RADAR MAP & OPTIMAL WINDOWS (/radar)
                 =============================================================== */}
              {activeSection === 'radar' && (
                <div className="station-page-stack">
                  <WeatherMap
                    lat={currentWeather.coord.lat}
                    lon={currentWeather.coord.lon}
                    cityName={currentWeather.name}
                    currentTemp={Math.round(currentWeather.main.temp)}
                    unitSymbol={unit === 'metric' ? '°C' : '°F'}
                    lang={lang}
                    onLocationSelect={(lat, lon) => void loadWeatherData({ lat, lon })}
                  />

                  <div className="station-two-col-grid">
                    <MultiModelEnsembleCard
                      ensemble={ensemble}
                      unit={unit}
                      lang={lang}
                      isLoading={isExtendedLoading}
                    />
                    <EarthquakeMonitorCard
                      cityLat={currentWeather.coord.lat}
                      cityLon={currentWeather.coord.lon}
                      cityName={currentWeather.name}
                      lang={lang}
                      maxItems={8}
                    />
                  </div>

                  {forecast && (
                    <AtmosphericInsightsCard
                      current={currentWeather}
                      hourlyItems={hourlyItems.length > 0 ? hourlyItems : forecast.list}
                      unit={unit}
                      lang={lang}
                      onSelectHour={(idx) => setSelectedHourlyIndex(idx)}
                    />
                  )}
                </div>
              )}

              {/* ===============================================================
                  PAGE 3: AVIATION, MARINE TIDES, SEISMIC & EARLY WARNING SIREN (/operational)
                 =============================================================== */}
              {activeSection === 'operational' && (
                <div className="station-page-stack">
                  <AdvancedAtmosphericSuite
                    current={currentWeather}
                    hourlyItems={
                      hourlyItems.length > 0 ? hourlyItems : forecast ? forecast.list : []
                    }
                    forecast={forecast}
                    pollution={airPollution}
                    unit={unit}
                    lang={lang}
                    initialTab="drone"
                    mode="operational"
                    onShowToast={addToast}
                  />

                  <div className="station-two-col-grid">
                    <div className="station-col-stack">
                      <EarthquakeMonitorCard
                        cityLat={currentWeather.coord.lat}
                        cityLon={currentWeather.coord.lon}
                        cityName={currentWeather.name}
                        lang={lang}
                        maxItems={8}
                      />
                      <DataExportBar
                        current={currentWeather}
                        hourlyItems={
                          hourlyItems.length > 0 ? hourlyItems : forecast ? forecast.list : []
                        }
                        forecast={forecast}
                        airPollution={airPollution}
                        nowcast={nowcast}
                        ensemble={ensemble}
                        healthTelemetry={healthTelemetry}
                        unit={unit}
                        lang={lang}
                        onShowToast={addToast}
                      />
                    </div>
                    <AstronomyCard
                      sunrise={currentWeather.sys.sunrise}
                      sunset={currentWeather.sys.sunset}
                      timezone={currentWeather.timezone}
                      lang={lang}
                    />
                  </div>
                </div>
              )}

              {/* ===============================================================
                  PAGE 4: SMART TRAVEL, ROUTE WEATHER & PACKING ASSISTANT (/travel)
                 =============================================================== */}
              {activeSection === 'travel' && (
                <div className="station-page-stack">
                  <RouteWeatherPlanner
                    current={currentWeather}
                    unit={unit}
                    lang={lang}
                  />

                  <AdvancedAtmosphericSuite
                    current={currentWeather}
                    hourlyItems={
                      hourlyItems.length > 0 ? hourlyItems : forecast ? forecast.list : []
                    }
                    forecast={forecast}
                    pollution={airPollution}
                    unit={unit}
                    lang={lang}
                    initialTab="travel"
                    mode="travel"
                    onShowToast={addToast}
                  />

                  <HealthAllergyCard
                    telemetry={healthTelemetry}
                    unit={unit}
                    lang={lang}
                    layout="strip"
                    isLoading={isExtendedLoading}
                  />

                  <div className="station-full-row">
                    <LifestyleIndexes
                      current={currentWeather}
                      pollution={airPollution}
                      forecast={forecast}
                      unit={unit}
                      lang={lang}
                    />
                  </div>
                </div>
              )}

              {/* ===============================================================
                  PAGE 5: CLIMATE TIME MACHINE, MYSTERY CITY & WIDGET LAB (/explore)
                 =============================================================== */}
              {activeSection === 'explore' && (
                <div className="station-page-stack">
                  <CommunityGrowthSuite
                    current={currentWeather}
                    unit={unit}
                    lang={lang}
                    onSelectCity={(city) => void loadWeatherData({ city })}
                    onShowToast={addToast}
                  />

                  <DataExportBar
                    current={currentWeather}
                    hourlyItems={
                      hourlyItems.length > 0 ? hourlyItems : forecast ? forecast.list : []
                    }
                    forecast={forecast}
                    airPollution={airPollution}
                    nowcast={nowcast}
                    ensemble={ensemble}
                    healthTelemetry={healthTelemetry}
                    unit={unit}
                    lang={lang}
                    onShowToast={addToast}
                  />
                </div>
              )}
            </>
          )}
        </main>

        {/* Command Palette (Ctrl/Cmd + K) */}
        {isCommandPaletteOpen && (
          <CommandPalette
            isOpen={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
            lang={lang}
            unit={unit}
            appearance={appearance}
            onToggleAppearance={handleToggleAppearance}
            batterySaver={batterySaver}
            canInstallPwa={Boolean(deferredInstallPrompt)}
            currentCity={currentWeather?.name || ''}
            favorites={favorites}
            onSelectCity={(city) => void loadWeatherData({ city })}
            onSelectCoords={(lat, lon) => void loadWeatherData({ lat, lon })}
            onToggleUnit={() => handleUnitChange(unit === 'metric' ? 'imperial' : 'metric')}
            onLangChange={handleLangChange}
            onOpenCompare={() => setIsComparisonOpen(true)}
            onOpenShare={() => setIsShareOpen(true)}
            onToggleBatterySaver={handleToggleBatterySaver}
            onInstallPwa={() => void handleInstallPwa()}
          />
        )}

        {/* Hourly Detail Modal */}
        {forecast && selectedHourlyIndex !== null && (
          <HourlyDetailModal
            isOpen={selectedHourlyIndex !== null}
            onClose={() => setSelectedHourlyIndex(null)}
            items={hourlyItems.length > 0 ? hourlyItems : forecast.list}
            currentIndex={selectedHourlyIndex}
            onSelectIndex={(idx) => setSelectedHourlyIndex(idx)}
            timezoneOffset={currentWeather ? currentWeather.timezone : 0}
            unit={unit}
            lang={lang}
          />
        )}

        {/* City Comparison Modal */}
        {currentWeather && isComparisonOpen && (
          <CityComparisonModal
            isOpen={isComparisonOpen}
            onClose={() => {
              setIsComparisonOpen(false);
              setCompareTargetCity(null);
            }}
            primaryWeather={currentWeather}
            initialCompareCity={compareTargetCity}
            unit={unit}
            lang={lang}
            onApplyCity={(cityName) => void loadWeatherData({ city: cityName })}
          />
        )}

        {/* Share Weather Modal */}
        {currentWeather && isShareOpen && (
          <ShareWeatherModal
            isOpen={isShareOpen}
            onClose={() => setIsShareOpen(false)}
            weather={currentWeather}
            pollution={airPollution}
            unit={unit}
            lang={lang}
            onShowToast={addToast}
          />
        )}

        {/* Sticky Floating Weather Pill (Desktop Only — Mobile uses Bottom Tab Bar) */}
        {currentWeather && (
          <div className="desktop-only-sticky-pill">
            <StickyWeatherPill
              weather={currentWeather}
              unit={unit}
              lang={lang}
              onOpenComparison={() => setIsComparisonOpen(true)}
            />
          </div>
        )}

        {/* Native-Style Ergonomic Mobile Bottom Navigation Bar */}
        <MobileBottomNav
          items={navItems.map((n) => ({
            id: n.id,
            href: n.href,
            shortLabel: n.shortLabel,
            icon: n.icon,
          }))}
          activeId={activeSection}
        />

        <ToastContainer toasts={toasts} />

        <footer className="app-footer" role="contentinfo">
          <div className="footer-inner">
            <div className="footer-brand-meta">
              <span className="footer-brand-name">WeatherAether</span>
              <span className="footer-dot-sep" aria-hidden="true">&bull;</span>
              <span className="footer-copyright-text">&copy; {new Date().getFullYear()} Dio</span>
            </div>

            <div className="footer-sources-line">
              <span>OpenWeatherMap</span>
              <span className="footer-dot-sep" aria-hidden="true">&bull;</span>
              <span>Open-Meteo</span>
              <span className="footer-dot-sep" aria-hidden="true">&bull;</span>
              <span>RainViewer</span>
            </div>

            <button
              type="button"
              className="footer-scroll-top-btn"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              aria-label={ui.backToTop}
              title={ui.backToTop}
            >
              <span>{ui.backToTop}</span>
              <ArrowUp size={13} />
            </button>
          </div>
        </footer>
      </div>
    </>
  );
}
