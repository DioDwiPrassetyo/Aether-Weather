'use client';

import React from 'react';
import Link from 'next/link';
import styles from './MobileBottomNav.module.css';

export interface MobileNavItem {
  id: string;
  href: string;
  shortLabel: string;
  icon: React.ReactNode;
}

interface MobileBottomNavProps {
  items: MobileNavItem[];
  activeId: string;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ items, activeId }) => {
  return (
    <nav className={styles.nav} aria-label="Mobile Navigation">
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <Link
            key={item.id}
            href={item.href}
            className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
            aria-current={isActive ? 'page' : undefined}
          >
            {item.icon}
            <span className={styles.label}>{item.shortLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
};
