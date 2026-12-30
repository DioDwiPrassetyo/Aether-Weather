'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  CloudSun,
  Search,
  X,
  MapPin,
  Bookmark,
  BookmarkCheck,
  RefreshCw,
  Globe,
  ArrowRightLeft,
  History,
  Trash2,
  Mic,
  Bell,
  BellRing,
  Check,
  SlidersHorizontal,
  BatteryCharging,
  Download,
  Command,
  Sun,
  Moon,
} from 'lucide-react';
import { GeocodingResult, UnitType } from '@/types/weather';
import {
  Language,
  SUPPORTED_LANGUAGES,
  getLanguageMeta,
  getTranslation,
} from '@/utils/i18n';
import { getUiStrings } from '@/utils/uiLocales';
import { searchGeocoding } from '@/utils/weatherUtils';
import {
  WeatherAlertPreferences,
} from '@/utils/weatherRules';
import {
  isNotificationSupported,
  getNotificationPermission,
  isNotificationActive,
  setNotificationActive,
  requestNotificationPermission,
  sendWeatherNotification,
} from '@/utils/notificationUtils';
import { AmbientSoundEngine } from './AmbientSoundEngine';

export interface RecentSearchItem {
  name: string;
  country: string;
  lat: number;
  lon: number;
}

const DISCOVERY_PRESETS: Record<'global' | 'regional' | 'climate', { city: string; cc: string }[]> = {
  global: [
    { city: 'Tokyo', cc: 'JP' },
    { city: 'London', cc: 'GB' },
    { city: 'New York', cc: 'US' },
    { city: 'Singapore', cc: 'SG' },
    { city: 'Paris', cc: 'FR' },
    { city: 'Dubai', cc: 'AE' },
    { city: 'Seoul', cc: 'KR' },
    { city: 'Sydney', cc: 'AU' },
  ],
  regional: [
    { city: 'Jakarta', cc: 'ID' },
    { city: 'Bandung', cc: 'ID' },
    { city: 'Surabaya', cc: 'ID' },
    { city: 'Denpasar', cc: 'ID' },
    { city: 'Yogyakarta', cc: 'ID' },
    { city: 'Kuala Lumpur', cc: 'MY' },
    { city: 'Bangkok', cc: 'TH' },
    { city: 'Taipei', cc: 'TW' },
  ],
  climate: [
    { city: 'Reykjavik', cc: 'IS' },
    { city: 'Sapporo', cc: 'JP' },
    { city: 'Zermatt', cc: 'CH' },
    { city: 'Tromsø', cc: 'NO' },
    { city: 'Cairo', cc: 'EG' },
    { city: 'Manaus', cc: 'BR' },
    { city: 'Wellington', cc: 'NZ' },
  ],
};

interface HeaderProps {
  unit: UnitType;
  onUnitChange: (unit: UnitType) => void;
  lang?: Language;
  onLangChange: (lang: Language) => void;
  alertPreferences: WeatherAlertPreferences;
  onAlertPreferencesChange: (preferences: WeatherAlertPreferences) => void;
  onSearch: (city: string) => void;
  onCoordsSearch: (lat: number, lon: number) => void;
  onRefresh: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  isLoading: boolean;
  recentSearches?: RecentSearchItem[];
  onSelectRecent: (item: RecentSearchItem) => void;
  onRemoveRecent: (name: string) => void;
  onClearRecent: () => void;
  onOpenComparison: () => void;
  onOpenShare?: () => void;
  onOpenCommandPalette?: () => void;
  appearance?: 'dark' | 'light';
  onToggleAppearance?: () => void;
  batterySaver?: boolean;
  onToggleBatterySaver?: () => void;
  lastUpdatedAt?: number | null;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
  onShowToast?: (msg: string, type?: 'info' | 'success' | 'error') => void;
  weatherId?: number;
  isNight?: boolean;
  windSpeedKmh?: number;
}

export const Header: React.FC<HeaderProps> = ({
  unit,
  onUnitChange,
  lang = 'id',
  onLangChange,
  alertPreferences,
  onAlertPreferencesChange,
  onSearch,
  onCoordsSearch,
  onRefresh,
  isFavorite,
  onToggleFavorite,
  isLoading,
  recentSearches = [],
  onSelectRecent,
  onRemoveRecent,
  onClearRecent,
  onOpenComparison,
  onOpenCommandPalette,
  appearance = 'dark',
  onToggleAppearance,
  batterySaver = false,
  onToggleBatterySaver,
  lastUpdatedAt = null,
  canInstallPwa = false,
  onInstallPwa,
  onShowToast,
  weatherId = 800,
  isNight = false,
  windSpeedKmh = 10,
}) => {
  const currentLang = lang || 'id';
  const currentLangMeta = getLanguageMeta(currentLang);
  const t = getTranslation(currentLang);
  const ui = getUiStrings(currentLang);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [searchError, setSearchError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showAlertSettings, setShowAlertSettings] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showControlCenter, setShowControlCenter] = useState(false);
  const [discoveryTab, setDiscoveryTab] = useState<'global' | 'regional' | 'climate'>('global');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isListening, setIsListening] = useState(false);
  const [hasVoiceSupport, setHasVoiceSupport] = useState(false);
  const [notifState, setNotifState] = useState<{
    supported: boolean;
    active: boolean;
    permission: NotificationPermission;
  }>({
    supported: false,
    active: false,
    permission: 'default',
  });

  const inputRef = useRef<HTMLInputElement | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const geocodeControllerRef = useRef<AbortController | null>(null);
  const geocodeRequestRef = useRef(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const controlCenterRef = useRef<HTMLDivElement | null>(null);
  const controlPopoverRef = useRef<HTMLDivElement | null>(null);
  const alertSettingsRef = useRef<HTMLElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Sync inert attribute on closed Control Center popover so hidden buttons are skipped by keyboard Tab
  useEffect(() => {
    const el = controlPopoverRef.current;
    if (!el) return;
    if (showControlCenter) {
      el.removeAttribute('inert');
    } else {
      el.setAttribute('inert', '');
    }
  }, [showControlCenter]);

  // Check speech recognition & notification support on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRec =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setHasVoiceSupport(!!SpeechRec);

      const supported = isNotificationSupported();
      const permission = getNotificationPermission();
      const active = isNotificationActive();
      setNotifState({ supported, active, permission });
    }
  }, []);

  const handleVoiceSearch = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      if (onShowToast) {
        onShowToast(t.voiceSearchError, 'error');
      } else {
        alert(t.voiceSearchError);
      }
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = currentLangMeta.speechLang;

      recognition.onstart = () => {
        setIsListening(true);
        if (onShowToast) {
          onShowToast(t.voiceSearchListening, 'info');
        }
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          const cleanedCity = transcript.replace(/[.,!?]/g, '').trim();
          setQuery(cleanedCity);
          setIsListening(false);
          onSearch(cleanedCity);
        }
      };

      recognition.onerror = (e: any) => {
        console.warn('Speech recognition error:', e);
        setIsListening(false);
        if (onShowToast) {
          onShowToast(t.voiceSearchError, 'error');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('Failed to start speech recognition:', err);
      setIsListening(false);
    }
  };

  const handleToggleNotifications = async () => {
    if (!notifState.supported) {
      if (onShowToast) {
        onShowToast(
          currentLang === 'id'
            ? 'Browser Anda belum mendukung Web Notifications API.'
            : 'Your browser does not support Web Notifications.',
          'error'
        );
      }
      return;
    }

    if (notifState.active) {
      setNotificationActive(false);
      setNotifState((prev) => ({ ...prev, active: false }));
      if (onShowToast) {
        onShowToast(
          currentLang === 'id' ? 'Notifikasi cuaca dimatikan.' : 'Weather notifications disabled.',
          'info'
        );
      }
      return;
    }

    const perm = await requestNotificationPermission();
    if (perm === 'granted') {
      setNotificationActive(true);
      setNotifState({ supported: true, active: true, permission: 'granted' });
      setShowAlertSettings(true);
      sendWeatherNotification('WeatherAether', {
        body:
          currentLang === 'id'
            ? 'Peringatan cuaca pilihan Anda akan dikirim saat aplikasi terbuka.'
            : 'Your selected weather alerts will be sent while the app is open.',
      });
      if (onShowToast) onShowToast(t.notificationsEnabled, 'success');
    } else {
      setNotifState((prev) => ({ ...prev, active: false, permission: perm }));
      if (onShowToast) onShowToast(t.notificationsDenied, 'error');
    }
  };

  // Keyboard shortcut '/' (never hijack when typing inside inputs, textareas, or editable elements)
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if (e.key === 'Escape') {
        if (showAlertSettings) setShowAlertSettings(false);
        if (showControlCenter) setShowControlCenter(false);
        if (showLangMenu) setShowLangMenu(false);
        return;
      }

      if (e.key === '/' && !isEditable && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [showAlertSettings, showControlCenter, showLangMenu]);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const targetNode = e.target as Node;
      if (containerRef.current && !containerRef.current.contains(targetNode)) {
        setShowSuggestions(false);
        setIsInputFocused(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(targetNode)) {
        setShowLangMenu(false);
      }
      if (controlCenterRef.current && !controlCenterRef.current.contains(targetNode)) {
        setShowControlCenter(false);
      }
      if (
        showAlertSettings &&
        alertSettingsRef.current &&
        !alertSettingsRef.current.contains(targetNode) &&
        !(controlCenterRef.current && controlCenterRef.current.contains(targetNode))
      ) {
        setShowAlertSettings(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showAlertSettings]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      geocodeControllerRef.current?.abort();
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setSearchError('');
    setIsSearching(false);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    geocodeControllerRef.current?.abort();
    geocodeRequestRef.current += 1;

    if (val.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      const requestId = geocodeRequestRef.current;
      const controller = new AbortController();
      geocodeControllerRef.current = controller;
      setIsSearching(true);
      try {
        const results = await searchGeocoding(val.trim(), controller.signal);
        if (requestId !== geocodeRequestRef.current) return;
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
        setSelectedIndex(-1);
        if (results.length === 0) {
          setSearchError(
            currentLang === 'id' ? 'Lokasi tidak ditemukan.' : 'No locations found.'
          );
        }
      } catch (err) {
        if (controller.signal.aborted || requestId !== geocodeRequestRef.current) return;
        setSuggestions([]);
        setShowSuggestions(false);
        setSearchError(
          err instanceof Error
            ? err.message
            : currentLang === 'id'
              ? 'Pencarian lokasi gagal.'
              : 'Location search failed.'
        );
      } finally {
        if (requestId === geocodeRequestRef.current) setIsSearching(false);
      }
    }, 300);
  };

  const handleSelectCity = (city: GeocodingResult) => {
    setQuery(city.name);
    setShowSuggestions(false);
    setIsInputFocused(false);
    onCoordsSearch(city.lat, city.lon);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' && suggestions.length > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp' && suggestions.length > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && suggestions[selectedIndex]) {
        handleSelectCity(suggestions[selectedIndex]);
      } else if (query.trim()) {
        setShowSuggestions(false);
        setIsInputFocused(false);
        onSearch(query.trim());
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setIsInputFocused(false);
    }
  };

  const handleGpsClick = () => {
    const showLocationError = (message: string) => {
      if (onShowToast) onShowToast(message, 'error');
      else window.alert(message);
    };

    if (!navigator.geolocation) {
      showLocationError(
        lang === 'id'
          ? 'Browser Anda tidak mendukung deteksi lokasi GPS.'
          : 'Geolocation is not supported by your browser.'
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onCoordsSearch(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        showLocationError(
          err.code === 1
            ? lang === 'id'
              ? 'Izin lokasi GPS ditolak.'
              : 'GPS location permission denied.'
            : lang === 'id'
            ? 'Gagal mendeteksi lokasi GPS.'
            : 'Failed to retrieve GPS location.'
        );
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const toggleLanguage = () => {
    setShowLangMenu((prev) => !prev);
  };

  const shouldShowDiscovery = isInputFocused && !query.trim();

  return (
    <header className="app-header">
      {/* Brand */}
      <div className="brand">
        <div className="brand-icon">
          <CloudSun className="icon-brand" size={26} color="#fef08a" />
        </div>
        <div className="brand-text">
          <h1>
            Weather<span>Aether</span>
          </h1>
          <span className="brand-subtitle">{t.brandSubtitle}</span>
        </div>
      </div>

      {/* Search Input Container */}
      <div className="search-container" ref={containerRef}>
        <div className="search-input-wrapper">
          <Search className="search-icon" size={18} />
          <input
            ref={inputRef}
            type="text"
            id="city-input"
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              setIsInputFocused(true);
              if (suggestions.length > 0) setShowSuggestions(true);
            }}
            aria-label={t.searchPlaceholder}
            aria-autocomplete="list"
            aria-expanded={showSuggestions || shouldShowDiscovery}
            aria-controls="city-suggestions"
            placeholder={ui.quickSearchHint}
            autoComplete="off"
            spellCheck="false"
          />
          {query && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => {
                setQuery('');
                setShowSuggestions(false);
                inputRef.current?.focus();
              }}
              title={t.clearSearchTooltip}
              aria-label={t.clearSearchTooltip}
            >
              <X size={16} />
            </button>
          )}

          {onOpenCommandPalette && !query && (
            <button
              type="button"
              className="cmd-k-trigger-btn"
              onClick={onOpenCommandPalette}
              title="Command Palette (Ctrl+K)"
              aria-label="Open Command Palette"
            >
              <Command size={12} />
              <span>K</span>
            </button>
          )}

          {/* Voice Search Button */}
          {hasVoiceSupport && (
            <button
              type="button"
              className={`voice-search-btn ${isListening ? 'listening' : ''}`}
              onClick={handleVoiceSearch}
              title={isListening ? t.voiceSearchListening : t.voiceSearchTooltip}
              aria-label={t.voiceSearchTooltip}
            >
              {isListening ? (
                <span className="mic-wave-container">
                  <Mic size={17} color="#ef4444" />
                  <span className="mic-pulse-ring"></span>
                </span>
              ) : (
                <Mic size={17} />
              )}
            </button>
          )}

          <button
            type="button"
            className="gps-btn"
            onClick={handleGpsClick}
            title={t.gpsTooltip}
            aria-label={t.gpsTooltip}
          >
            <MapPin size={18} />
            <span className="gps-pulse"></span>
          </button>
        </div>

        {/* Integrated Search Discovery & Recent Searches Dropdown (Replaces Standalone QuickChips Bar) */}
        {shouldShowDiscovery && (
          <div className="autocomplete-list recent-searches-list discovery-dropdown">
            {recentSearches.length > 0 && (
              <>
                <div className="recent-list-header">
                  <span className="recent-list-title">
                    <History size={13} color="#38bdf8" /> {t.recentSearchesTitle}
                  </span>
                  <button
                    type="button"
                    className="clear-history-btn"
                    onClick={onClearRecent}
                    title={t.clearHistory}
                  >
                    <Trash2 size={12} /> {t.clearHistory}
                  </button>
                </div>

                {recentSearches.slice(0, 4).map((item, idx) => (
                  <div
                    key={`${item.lat}-${item.lon}-${idx}`}
                    className="autocomplete-item recent-item"
                  >
                    <button
                      type="button"
                      className="recent-item-main-btn"
                      onClick={() => {
                        setQuery(item.name);
                        setIsInputFocused(false);
                        onSelectRecent(item);
                      }}
                    >
                      <span className="item-left">
                        <History size={14} color="#94a3b8" aria-hidden="true" />
                        <span className="item-city">{item.name}</span>
                      </span>
                      <span className="item-country">{item.country}</span>
                    </button>
                    <button
                      type="button"
                      className="remove-recent-btn"
                      onClick={() => onRemoveRecent(item.name)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </>
            )}

            <div className="discovery-section">
              <div className="discovery-tabs" role="tablist">
                {(
                  [
                    ['global', ui.popularCitiesTab],
                    ['regional', ui.regionalCitiesTab],
                    ['climate', ui.climateZonesTab],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={discoveryTab === key}
                    className={`discovery-tab-btn ${discoveryTab === key ? 'active' : ''}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setDiscoveryTab(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="discovery-chips-grid">
                {DISCOVERY_PRESETS[discoveryTab].map((preset) => (
                  <button
                    key={preset.city}
                    type="button"
                    className="discovery-city-chip"
                    onClick={() => {
                      setQuery(preset.city);
                      setIsInputFocused(false);
                      onSearch(preset.city);
                    }}
                  >
                    <span>{preset.city}</span>
                    <span className="discovery-cc">{preset.cc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Autocomplete Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="autocomplete-list" id="city-suggestions" role="listbox" style={{ display: 'flex' }}>
            {suggestions.map((city, idx) => (
              <div
                key={`${city.lat}-${city.lon}-${idx}`}
                className={`autocomplete-item ${idx === selectedIndex ? 'selected' : ''}`}
                role="option"
                aria-selected={idx === selectedIndex}
                tabIndex={0}
                onClick={() => handleSelectCity(city)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    handleSelectCity(city);
                  }
                }}
              >
                <div className="item-left">
                  <MapPin size={16} color="#38bdf8" />
                  <div>
                    <span className="item-city">{city.name}</span>
                    {city.state && <span className="item-state">{city.state}</span>}
                  </div>
                </div>
                <span className="item-country">{city.country}</span>
              </div>
            ))}
          </div>
        )}
        {(isSearching || searchError) && (
          <div className="search-status" role="status" aria-live="polite">
            {isSearching ? ui.searchingLocations : searchError}
          </div>
        )}
      </div>

      {/* Streamlined Header Controls (Bookmark • Unit • Language • Control Center) */}
      <div className="header-controls">
        {/* Bookmark Favorite (Watchlist) */}
        <button
          type="button"
          className={`control-btn ${isFavorite ? 'active' : ''}`}
          onClick={onToggleFavorite}
          title={isFavorite ? t.favoriteRemoveTooltip : t.favoriteAddTooltip}
          aria-label={isFavorite ? t.favoriteRemoveTooltip : t.favoriteAddTooltip}
        >
          {isFavorite ? <BookmarkCheck size={17} color="#facc15" /> : <Bookmark size={17} />}
        </button>

        {/* Temperature Unit Toggle (°C / °F) */}
        <div className="unit-toggle" role="radiogroup" aria-label={ui.unitLabel}>
          <button
            type="button"
            className={`unit-btn ${unit === 'metric' ? 'active' : ''}`}
            onClick={() => onUnitChange('metric')}
            role="radio"
            aria-checked={unit === 'metric'}
            aria-label="Celsius"
          >
            °C
          </button>
          <button
            type="button"
            className={`unit-btn ${unit === 'imperial' ? 'active' : ''}`}
            onClick={() => onUnitChange('imperial')}
            role="radio"
            aria-checked={unit === 'imperial'}
            aria-label="Fahrenheit"
          >
            °F
          </button>
        </div>

        {/* Multi-Language Switcher (12 World Languages) */}
        <div className="lang-menu-wrapper" ref={langMenuRef}>
          <button
            type="button"
            className={`control-btn lang-toggle-btn ${showLangMenu ? 'active' : ''}`}
            onClick={toggleLanguage}
            title={`${currentLangMeta.flag} ${currentLangMeta.nativeName}`}
            aria-label={ui.languageLabel}
            aria-expanded={showLangMenu}
            aria-haspopup="listbox"
          >
            <Globe size={15} color="#38bdf8" />
            <span className="lang-label">{currentLang.toUpperCase()}</span>
          </button>

          {showLangMenu && (
            <div className="lang-popover-menu" role="listbox" aria-label={ui.languageLabel}>
              <div className="lang-popover-grid">
                {SUPPORTED_LANGUAGES.map((item) => {
                  const isCurrentEffective = item.code === currentLang;
                  return (
                    <button
                      type="button"
                      key={item.code}
                      role="option"
                      aria-selected={isCurrentEffective}
                      className={`lang-option-item ${isCurrentEffective ? 'active' : ''}`}
                      onClick={() => {
                        onLangChange(item.code);
                        setShowLangMenu(false);
                      }}
                    >
                      <span className="lang-option-flag">{item.flag}</span>
                      <div className="lang-option-text">
                        <span className="lang-option-native">{item.nativeName}</span>
                        <span className="lang-option-code">{item.code.toUpperCase()}</span>
                      </div>
                      {isCurrentEffective && <Check size={13} color="#38bdf8" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Unified Control Center Popover (Audio, Alerts, Battery Saver, Compare, Refresh, Install PWA) */}
        <div className="control-center-wrapper" ref={controlCenterRef}>
          <button
            type="button"
            className={`control-btn control-center-btn ${showControlCenter ? 'active' : ''}`}
            onClick={() => setShowControlCenter((open) => !open)}
            title={ui.controlCenter}
            aria-label={ui.controlCenter}
            aria-expanded={showControlCenter}
          >
            <SlidersHorizontal size={16} />
            {(notifState.active || batterySaver) && <span className="control-active-dot" />}
          </button>

          {/* Keep mounted while hidden so AmbientSoundEngine audio keeps playing smoothly */}
          <div
            ref={controlPopoverRef}
            className={`control-center-popover ${showControlCenter ? 'open' : 'closed'}`}
            aria-hidden={!showControlCenter}
          >
            <div className="cc-header">
              <span>
                {ui.controlCenter}
                {lastUpdatedAt && (
                  <small style={{ marginLeft: 8, opacity: 0.72, fontWeight: 500 }}>
                    {new Date(lastUpdatedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </small>
                )}
              </span>
              <button
                type="button"
                className="cc-refresh-btn"
                onClick={() => {
                  onRefresh();
                }}
                title={t.refreshTooltip}
                aria-label={t.refreshTooltip}
              >
                <RefreshCw size={13} className={isLoading ? 'spinning' : ''} />
              </button>
            </div>

            {/* Inline Ambient Sound Engine (zero nested popover overlap) */}
            <AmbientSoundEngine
              weatherId={weatherId}
              isNight={isNight}
              windSpeedKmh={windSpeedKmh}
              lang={currentLang}
              inline
            />

            {/* Daylight / Dark Appearance Toggle */}
            {onToggleAppearance && (
              <button
                type="button"
                className={`cc-action-row ${appearance === 'light' ? 'active' : ''}`}
                onClick={onToggleAppearance}
                aria-pressed={appearance === 'light'}
              >
                <div className="cc-action-left">
                  {appearance === 'light' ? (
                    <Sun size={15} color="#f59e0b" />
                  ) : (
                    <Moon size={15} color="#38bdf8" />
                  )}
                  <div>
                    <div className="cc-action-title">
                      {currentLang === 'id' || currentLang === 'ms' ? 'Mode Tampilan' : 'Appearance'}
                    </div>
                    <div className="cc-action-sub">
                      {appearance === 'light'
                        ? currentLang === 'id' || currentLang === 'ms'
                          ? 'Swiss Daylight (Terang)'
                          : 'Swiss Daylight (Light)'
                        : currentLang === 'id' || currentLang === 'ms'
                          ? 'Atmosfer Gelap Adaptif'
                          : 'Adaptive Dark Telemetry'}
                    </div>
                  </div>
                </div>
                <span className={`cc-pill-state ${appearance === 'light' ? 'on' : ''}`}>
                  {appearance === 'light' ? 'LIGHT' : 'DARK'}
                </span>
              </button>
            )}

            {/* Battery Saver / Reduced Motion */}
            {onToggleBatterySaver && (
              <button
                type="button"
                className={`cc-action-row ${batterySaver ? 'active' : ''}`}
                onClick={onToggleBatterySaver}
                aria-pressed={batterySaver}
              >
                <div className="cc-action-left">
                  <BatteryCharging size={15} color={batterySaver ? '#34d399' : '#94a3b8'} />
                  <div>
                    <div className="cc-action-title">{ui.batterySaver}</div>
                    <div className="cc-action-sub">{ui.batterySaverDesc}</div>
                  </div>
                </div>
                <span className={`cc-pill-state ${batterySaver ? 'on' : ''}`}>
                  {batterySaver ? 'ON' : 'OFF'}
                </span>
              </button>
            )}

            {/* Browser Weather Notifications */}
            <button
              type="button"
              className={`cc-action-row ${notifState.active ? 'active' : ''}`}
              onClick={() => {
                if (notifState.active) {
                  setShowAlertSettings((open) => !open);
                } else {
                  void handleToggleNotifications();
                }
              }}
            >
              <div className="cc-action-left">
                {notifState.active ? (
                  <BellRing size={15} color="#38bdf8" />
                ) : (
                  <Bell size={15} color="#94a3b8" />
                )}
                <div>
                  <div className="cc-action-title">{ui.alertsLabel}</div>
                  <div className="cc-action-sub">
                    {notifState.active ? t.notificationsEnabled : t.notificationsTooltip}
                  </div>
                </div>
              </div>
              <span className={`cc-pill-state ${notifState.active ? 'on' : ''}`}>
                {notifState.active ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Compare Cities */}
            <button
              type="button"
              className="cc-action-row"
              onClick={() => {
                setShowControlCenter(false);
                onOpenComparison();
              }}
            >
              <div className="cc-action-left">
                <ArrowRightLeft size={15} color="#38bdf8" />
                <div className="cc-action-title">{t.compareButton}</div>
              </div>
            </button>

            {/* Install App (PWA) when supported */}
            {canInstallPwa && onInstallPwa && (
              <button
                type="button"
                className="cc-action-row cc-install-row"
                onClick={() => {
                  setShowControlCenter(false);
                  onInstallPwa();
                }}
              >
                <div className="cc-action-left">
                  <Download size={15} color="#34d399" />
                  <div>
                    <div className="cc-action-title">{ui.installApp}</div>
                    <div className="cc-action-sub">{ui.installAppDesc}</div>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
        {showAlertSettings && notifState.active && (
          <section
            ref={alertSettingsRef}
            className="alert-notification-settings"
            id="alert-notification-settings"
            role="dialog"
            aria-label={currentLang === 'id' ? 'Preferensi peringatan' : 'Alert preferences'}
          >
            <div className="alert-settings-header">
              <h3>{currentLang === 'id' ? 'Peringatan cuaca' : 'Weather alerts'}</h3>
              <button
                type="button"
                className="alert-settings-close-btn"
                onClick={() => setShowAlertSettings(false)}
                aria-label={currentLang === 'id' ? 'Tutup preferensi peringatan' : 'Close alert preferences'}
              >
                <X size={14} />
              </button>
            </div>
            <p>
              {currentLang === 'id'
                ? 'Notifikasi hanya muncul saat aplikasi terbuka. Bukan layanan peringatan resmi.'
                : 'Notifications appear only while the app is open. Not an official warning service.'}
            </p>
            {(
              [
                ['thunderstorm', currentLang === 'id' ? 'Badai petir' : 'Thunderstorms'],
                ['heavyRain', currentLang === 'id' ? 'Potensi hujan deras' : 'Heavy rain potential'],
                ['extremeHeat', currentLang === 'id' ? 'Panas ekstrem' : 'Extreme heat'],
                ['highWind', currentLang === 'id' ? 'Angin kencang' : 'High wind'],
                ['poorAirQuality', currentLang === 'id' ? 'Kualitas udara buruk' : 'Poor air quality'],
                ['lowVisibility', currentLang === 'id' ? 'Jarak pandang rendah' : 'Low visibility'],
              ] as const
            ).map(([key, label]) => (
              <label className="alert-preference-toggle" key={key}>
                <input
                  type="checkbox"
                  checked={alertPreferences[key]}
                  onChange={(event) =>
                    onAlertPreferencesChange({
                      ...alertPreferences,
                      [key]: event.target.checked,
                    })
                  }
                />
                <span>{label}</span>
              </label>
            ))}
            <label className="alert-preference-field">
              {currentLang === 'id' ? 'Peluang hujan mulai (%)' : 'Rain chance threshold (%)'}
              <input
                type="number"
                min="1"
                max="100"
                value={alertPreferences.rainProbabilityThreshold}
                onChange={(event) =>
                  onAlertPreferencesChange({
                    ...alertPreferences,
                    rainProbabilityThreshold: Number(event.target.value),
                  })
                }
              />
            </label>
            <label className="alert-preference-field">
              {currentLang === 'id' ? 'Ambang panas (°C)' : 'Heat threshold (°C)'}
              <input
                type="number"
                min="25"
                max="50"
                value={alertPreferences.heatThresholdC}
                onChange={(event) =>
                  onAlertPreferencesChange({
                    ...alertPreferences,
                    heatThresholdC: Number(event.target.value),
                  })
                }
              />
            </label>
            <label className="alert-preference-field">
              {currentLang === 'id' ? 'Ambang angin (km/j)' : 'Wind threshold (km/h)'}
              <input
                type="number"
                min="10"
                max="150"
                value={alertPreferences.windThresholdKmh}
                onChange={(event) =>
                  onAlertPreferencesChange({
                    ...alertPreferences,
                    windThresholdKmh: Number(event.target.value),
                  })
                }
              />
            </label>
            <label className="alert-preference-field">
              {currentLang === 'id' ? 'Ambang AQI (1–5)' : 'AQI threshold (1–5)'}
              <input
                type="number"
                min="1"
                max="5"
                value={alertPreferences.airQualityThreshold}
                onChange={(event) =>
                  onAlertPreferencesChange({
                    ...alertPreferences,
                    airQualityThreshold: Number(event.target.value),
                  })
                }
              />
            </label>
            <label className="alert-preference-field">
              {currentLang === 'id' ? 'Jarak pandang (meter)' : 'Visibility (meters)'}
              <input
                type="number"
                min="100"
                max="10000"
                step="100"
                value={alertPreferences.visibilityThresholdM}
                onChange={(event) =>
                  onAlertPreferencesChange({
                    ...alertPreferences,
                    visibilityThresholdM: Number(event.target.value),
                  })
                }
              />
            </label>
            <button
              className="alert-settings-disable"
              onClick={() => {
                setNotificationActive(false);
                setNotifState((prev) => ({ ...prev, active: false }));
                setShowAlertSettings(false);
              }}
            >
              {currentLang === 'id' ? 'Matikan notifikasi' : 'Turn off notifications'}
            </button>
          </section>
        )}
      </div>
    </header>
  );
};
