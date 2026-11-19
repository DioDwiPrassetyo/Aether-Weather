import React from 'react';
import Link from 'next/link';
import { Compass, Home, Radar, Plane, Briefcase } from 'lucide-react';

export default function NotFound() {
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
          maxWidth: '500px',
          padding: '32px 26px',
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
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.76rem',
            letterSpacing: '0.08em',
            color: '#38bdf8',
            padding: '4px 10px',
            borderRadius: '999px',
            background: 'rgba(56, 189, 248, 0.12)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
          }}
        >
          404 • STATION NOT FOUND
        </span>

        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', margin: 0 }}>
          Koordinat Halaman Tidak Ditemukan
        </h1>
        <p style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.55, margin: 0 }}>
          Halaman yang Anda cari tidak tersedia atau telah dipindahkan. Pilih salah satu stasiun
          WeatherAether di bawah ini.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '8px',
          }}
        >
          {[
            { href: '/', label: 'Beranda', icon: <Home size={14} /> },
            { href: '/radar', label: 'Peta & Radar', icon: <Radar size={14} /> },
            { href: '/operational', label: 'Aviasi & Laut', icon: <Plane size={14} /> },
            { href: '/travel', label: 'Perjalanan', icon: <Briefcase size={14} /> },
            { href: '/explore', label: 'Lab & Kuis', icon: <Compass size={14} /> },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                background: 'rgba(255, 255, 255, 0.04)',
                color: '#e2e8f0',
                fontSize: '0.8rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
