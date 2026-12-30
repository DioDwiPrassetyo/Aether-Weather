'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { WeatherDashboardClient, StationSection } from '@/components/WeatherDashboardClient';

function slugToCityName(slug: string): string {
  const decoded = decodeURIComponent(slug || 'jakarta').trim();
  return decoded
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function resolveStationRoute(pathname: string | null): {
  isStationRoute: boolean;
  section: StationSection;
  routeCity?: string;
} {
  if (!pathname || pathname === '/') {
    return { isStationRoute: true, section: 'overview' };
  }
  if (pathname === '/radar' || pathname.startsWith('/radar/')) {
    return { isStationRoute: true, section: 'radar' };
  }
  if (pathname === '/operational' || pathname.startsWith('/operational/')) {
    return { isStationRoute: true, section: 'operational' };
  }
  if (pathname === '/travel' || pathname.startsWith('/travel/')) {
    return { isStationRoute: true, section: 'travel' };
  }
  if (pathname === '/explore' || pathname.startsWith('/explore/')) {
    return { isStationRoute: true, section: 'explore' };
  }
  if (pathname.startsWith('/city/')) {
    const slug = pathname.slice('/city/'.length).split('/')[0];
    if (slug) {
      return {
        isStationRoute: true,
        section: 'overview',
        routeCity: slugToCityName(slug),
      };
    }
  }
  return { isStationRoute: false, section: 'overview' };
}

class StationErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            background: '#070b14',
            color: '#f8fafc',
          }}
        >
          <div style={{ maxWidth: 440, textAlign: 'center' }}>
            <h1 style={{ fontFamily: 'var(--font-heading)', marginBottom: 8 }}>
              Gangguan Sesi Telemetri
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginBottom: 16 }}>
              Terjadi kesalahan tampilan sementara. Muat ulang stasiun untuk memulihkan data cuaca.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                if (typeof window !== 'undefined') window.location.reload();
              }}
              style={{
                padding: '10px 18px',
                borderRadius: 10,
                border: '1px solid rgba(56,189,248,0.45)',
                background: 'rgba(56,189,248,0.16)',
                color: '#f8fafc',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Muat Ulang Stasiun
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

export function StationShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const route = resolveStationRoute(pathname);

  if (!route.isStationRoute) {
    return <>{children}</>;
  }

  return (
    <StationErrorBoundary>
      {children}
      <WeatherDashboardClient section={route.section} initialCity={route.routeCity} />
    </StationErrorBoundary>
  );
}
