'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { CloudOff, RotateCcw, Home } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('WeatherAether boundary caught error:', error);
  }, [error]);

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'linear-gradient(155deg, #070b14 0%, #0b1324 55%, #0f1c33 100%)',
        color: '#f8fafc',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          padding: '28px 24px',
          borderRadius: '18px',
          background: 'rgba(11, 17, 29, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '14px',
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '14px',
            background: 'rgba(239, 68, 68, 0.14)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CloudOff size={24} color="#f87171" />
        </div>

        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', margin: 0 }}>
          Gangguan Telemetri Sementara
        </h1>
        <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.55, margin: 0 }}>
          Terjadi kesalahan tak terduga saat memuat stasiun cuaca. Anda dapat mencoba memuat ulang
          atau kembali ke halaman utama.
        </p>

        {error?.digest && (
          <code
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              color: '#64748b',
              padding: '3px 8px',
              borderRadius: 6,
              background: 'rgba(255,255,255,0.04)',
            }}
          >
            ref: {error.digest}
          </code>
        )}

        <div style={{ display: 'flex', gap: '10px', marginTop: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={reset}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(56, 189, 248, 0.45)',
              background: 'rgba(14, 165, 233, 0.2)',
              color: '#f8fafc',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={15} />
            <span>Coba Lagi</span>
          </button>

          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#cbd5e1',
              fontSize: '0.82rem',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <Home size={15} />
            <span>Beranda</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
