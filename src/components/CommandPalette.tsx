'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  LayoutDashboard,
  Radar,
  Plane,
  Briefcase,
  Compass,
  ArrowLeftRight,
  Share2,
  Thermometer,
  BatteryCharging,
  Download,
  Globe,
  Loader2,
  Sun,
  Moon,
} from 'lucide-react';
import { FavoriteLocation, GeocodingResult, UnitType } from '@/types/weather';
import { Language, SUPPORTED_LANGUAGES, getTranslation } from '@/utils/i18n';
import { getUiStrings } from '@/utils/uiLocales';
import { searchGeocoding } from '@/utils/weatherUtils';
import { useModalA11y } from '@/hooks/useModalA11y';
import styles from './CommandPalette.module.css';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  unit: UnitType;
  appearance?: 'dark' | 'light';
  onToggleAppearance?: () => void;
  batterySaver: boolean;
  canInstallPwa: boolean;
  currentCity: string;
  favorites: FavoriteLocation[];
  onSelectCity: (city: string) => void;
  onSelectCoords: (lat: number, lon: number) => void;
  onToggleUnit: () => void;
  onLangChange: (lang: Language) => void;
  onOpenCompare: () => void;
  onOpenShare: () => void;
  onToggleBatterySaver: () => void;
  onInstallPwa: () => void;
}

interface PaletteEntry {
  id: string;
  group: 'cities' | 'pages' | 'actions' | 'languages';
  label: string;
  meta?: string;
  icon: React.ReactNode;
  run: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  lang,
  unit,
  appearance = 'dark',
  onToggleAppearance,
  batterySaver,
  canInstallPwa,
  currentCity,
  favorites,
  onSelectCity,
  onSelectCoords,
  onToggleUnit,
  onLangChange,
  onOpenCompare,
  onOpenShare,
  onToggleBatterySaver,
  onInstallPwa,
}) => {
  const router = useRouter();
  const t = getTranslation(lang);
  const ui = getUiStrings(lang);

  const [query, setQuery] = useState('');
  const [geoHits, setGeoHits] = useState<GeocodingResult[]>([]);
  const [searchingGeo, setSearchingGeo] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useModalA11y({
    isOpen,
    onClose,
    containerRef: dialogRef,
    initialFocusRef: inputRef,
  });

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setGeoHits([]);
      setActiveIdx(0);
    }
  }, [isOpen]);

  // Debounced live city geocoding inside Command Palette
  useEffect(() => {
    if (!isOpen || query.trim().length < 2) {
      setGeoHits([]);
      setSearchingGeo(false);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearchingGeo(true);
      try {
        const res = await searchGeocoding(query.trim(), controller.signal);
        if (!controller.signal.aborted) setGeoHits(res.slice(0, 4));
      } catch {
        if (!controller.signal.aborted) setGeoHits([]);
      } finally {
        if (!controller.signal.aborted) setSearchingGeo(false);
      }
    }, 240);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  const citySuffix = currentCity ? `?city=${encodeURIComponent(currentCity)}` : '';

  const entries = useMemo<PaletteEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const items: PaletteEntry[] = [];

    // 1. Live geocode results or saved favorites
    if (geoHits.length > 0) {
      geoHits.forEach((g, idx) => {
        items.push({
          id: `geo-${idx}-${g.lat}-${g.lon}`,
          group: 'cities',
          label: `${g.name}${g.state ? `, ${g.state}` : ''}`,
          meta: g.country,
          icon: <MapPin size={15} color="#38bdf8" />,
          run: () => {
            onSelectCoords(g.lat, g.lon);
            onClose();
          },
        });
      });
    } else if (!q) {
      const quickCities =
        favorites.length > 0
          ? favorites.slice(0, 4).map((f) => ({ name: f.city, country: f.country }))
          : [
              { name: 'Jakarta', country: 'ID' },
              { name: 'Tokyo', country: 'JP' },
              { name: 'London', country: 'GB' },
              { name: 'Singapore', country: 'SG' },
            ];
      quickCities.forEach((c) => {
        items.push({
          id: `quick-${c.name}`,
          group: 'cities',
          label: c.name,
          meta: c.country,
          icon: <MapPin size={15} color="#38bdf8" />,
          run: () => {
            onSelectCity(c.name);
            onClose();
          },
        });
      });
    }

    // 2. Pages
    const pages: PaletteEntry[] = [
      {
        id: 'page-overview',
        group: 'pages',
        label: t.navOverview,
        meta: '/',
        icon: <LayoutDashboard size={15} />,
        run: () => {
          router.push(`/${citySuffix}`);
          onClose();
        },
      },
      {
        id: 'page-radar',
        group: 'pages',
        label: t.navRadar,
        meta: '/radar',
        icon: <Radar size={15} />,
        run: () => {
          router.push(`/radar${citySuffix}`);
          onClose();
        },
      },
      {
        id: 'page-operational',
        group: 'pages',
        label: t.navOperational,
        meta: '/operational',
        icon: <Plane size={15} />,
        run: () => {
          router.push(`/operational${citySuffix}`);
          onClose();
        },
      },
      {
        id: 'page-travel',
        group: 'pages',
        label: t.navTravel,
        meta: '/travel',
        icon: <Briefcase size={15} />,
        run: () => {
          router.push(`/travel${citySuffix}`);
          onClose();
        },
      },
      {
        id: 'page-explore',
        group: 'pages',
        label: t.navExplore,
        meta: '/explore',
        icon: <Compass size={15} />,
        run: () => {
          router.push(`/explore${citySuffix}`);
          onClose();
        },
      },
    ];

    // 3. Actions
    const actions: PaletteEntry[] = [
      {
        id: 'act-unit',
        group: 'actions',
        label: ui.cmdToggleUnit,
        meta: unit === 'metric' ? '°C → °F' : '°F → °C',
        icon: <Thermometer size={15} />,
        run: () => {
          onToggleUnit();
          onClose();
        },
      },
      {
        id: 'act-compare',
        group: 'actions',
        label: ui.cmdOpenCompare,
        icon: <ArrowLeftRight size={15} />,
        run: () => {
          onOpenCompare();
          onClose();
        },
      },
      {
        id: 'act-share',
        group: 'actions',
        label: ui.cmdOpenShare,
        icon: <Share2 size={15} />,
        run: () => {
          onOpenShare();
          onClose();
        },
      },
      {
        id: 'act-battery',
        group: 'actions',
        label: ui.cmdToggleBatterySaver,
        meta: batterySaver ? 'ON' : 'OFF',
        icon: <BatteryCharging size={15} />,
        run: () => {
          onToggleBatterySaver();
          onClose();
        },
      },
    ];

    if (onToggleAppearance) {
      const isId = lang === 'id' || lang === 'ms';
      actions.push({
        id: 'act-appearance',
        group: 'actions',
        label: isId ? 'Ganti Mode Terang / Gelap' : 'Switch Light / Dark Mode',
        meta: appearance === 'light' ? 'LIGHT → DARK' : 'DARK → LIGHT',
        icon: appearance === 'light' ? <Moon size={15} /> : <Sun size={15} />,
        run: () => {
          onToggleAppearance();
          onClose();
        },
      });
    }

    if (canInstallPwa) {
      actions.push({
        id: 'act-install',
        group: 'actions',
        label: ui.cmdInstallPwa,
        meta: 'PWA',
        icon: <Download size={15} color="#34d399" />,
        run: () => {
          onInstallPwa();
          onClose();
        },
      });
    }

    // 4. Languages (filterable when typing)
    const languages: PaletteEntry[] = SUPPORTED_LANGUAGES.map((l) => ({
      id: `lang-${l.code}`,
      group: 'languages',
      label: `${l.flag} ${l.nativeName}`,
      meta: l.code.toUpperCase(),
      icon: <Globe size={14} />,
      run: () => {
        onLangChange(l.code);
        onClose();
      },
    }));

    const matches = (entry: PaletteEntry) =>
      !q ||
      entry.label.toLowerCase().includes(q) ||
      (entry.meta && entry.meta.toLowerCase().includes(q));

    pages.filter(matches).forEach((p) => items.push(p));
    actions.filter(matches).forEach((a) => items.push(a));
    if (q) {
      languages.filter(matches).forEach((l) => items.push(l));
    }

    return items;
  }, [
    query,
    geoHits,
    favorites,
    t,
    ui,
    lang,
    unit,
    appearance,
    onToggleAppearance,
    batterySaver,
    canInstallPwa,
    citySuffix,
    router,
    onSelectCity,
    onSelectCoords,
    onToggleUnit,
    onLangChange,
    onOpenCompare,
    onOpenShare,
    onToggleBatterySaver,
    onInstallPwa,
    onClose,
  ]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, geoHits.length]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown' && entries.length > 0) {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % entries.length);
    } else if (e.key === 'ArrowUp' && entries.length > 0) {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + entries.length) % entries.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (entries[activeIdx]) {
        entries[activeIdx].run();
      } else if (query.trim()) {
        onSelectCity(query.trim());
        onClose();
      }
    }
  };

  const groupLabels: Record<PaletteEntry['group'], string> = {
    cities: ui.cmdSectionCities,
    pages: ui.cmdSectionPages,
    actions: ui.cmdSectionActions,
    languages: ui.cmdSectionLanguages,
  };

  let lastGroup: string | null = null;

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        tabIndex={-1}
      >
        <div className={styles.inputRow}>
          {searchingGeo ? (
            <Loader2 size={17} color="#38bdf8" className="spinning" />
          ) : (
            <Search size={17} color="#94a3b8" />
          )}
          <input
            ref={inputRef}
            type="text"
            className={styles.input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ui.cmdPlaceholder}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className={styles.escPill} onClick={onClose}>
            {ui.cmdEscClose}
          </button>
        </div>

        <div className={styles.list} role="listbox">
          {entries.length === 0 ? (
            <div className={styles.empty}>{ui.cmdNoResults}</div>
          ) : (
            entries.map((entry, idx) => {
              const showGroup = entry.group !== lastGroup;
              lastGroup = entry.group;
              return (
                <React.Fragment key={entry.id}>
                  {showGroup && (
                    <div className={styles.sectionLabel}>{groupLabels[entry.group]}</div>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={idx === activeIdx}
                    className={`${styles.item} ${idx === activeIdx ? styles.itemActive : ''}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={entry.run}
                  >
                    <span className={styles.itemLeft}>
                      {entry.icon}
                      <span className={styles.itemText}>{entry.label}</span>
                    </span>
                    {entry.meta && <span className={styles.itemMeta}>{entry.meta}</span>}
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
