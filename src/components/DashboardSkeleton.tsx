'use client';

import React from 'react';
import styles from './DashboardSkeleton.module.css';

interface DashboardSkeletonProps {
  label?: string;
}

export const DashboardSkeleton: React.FC<DashboardSkeletonProps> = ({
  label = 'Loading atmospheric telemetry...',
}) => {
  return (
    <div className={styles.wrapper} role="status" aria-live="polite" aria-label={label}>
      <div className={styles.col}>
        {/* Hero Card Skeleton */}
        <div className={styles.card}>
          <div className={styles.heroTop}>
            <div className={styles.shimmer} style={{ width: '42%', height: 22 }} />
            <div className={styles.shimmer} style={{ width: 96, height: 22 }} />
          </div>
          <div className={styles.heroTempRow}>
            <div className={styles.shimmer} style={{ width: 150, height: 74 }} />
            <div className={styles.shimmer} style={{ width: 84, height: 84, borderRadius: '50%' }} />
          </div>
          <div className={styles.shimmer} style={{ width: '100%', height: 56, borderRadius: 12 }} />
        </div>

        {/* Hourly Strip Skeleton */}
        <div className={styles.card}>
          <div className={styles.shimmer} style={{ width: '36%', height: 18 }} />
          <div className={styles.hourlyStrip}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={styles.shimmer} style={{ height: 88, borderRadius: 12 }} />
            ))}
          </div>
        </div>

        {/* Chart Skeleton */}
        <div className={styles.card}>
          <div className={styles.shimmer} style={{ width: '44%', height: 18 }} />
          <div className={styles.shimmer} style={{ width: '100%', height: 150, borderRadius: 12 }} />
        </div>
      </div>

      <div className={styles.col}>
        {/* Metrics Grid Skeleton */}
        <div className={styles.card}>
          <div className={styles.shimmer} style={{ width: '48%', height: 18 }} />
          <div className={styles.metricGrid}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={styles.shimmer} style={{ height: 96, borderRadius: 12 }} />
            ))}
          </div>
        </div>

        {/* Secondary Card Skeleton */}
        <div className={styles.card}>
          <div className={styles.shimmer} style={{ width: '54%', height: 18 }} />
          <div className={styles.shimmer} style={{ width: '100%', height: 112, borderRadius: 12 }} />
        </div>
      </div>
    </div>
  );
};
