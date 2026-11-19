'use client';

import React from 'react';
import styles from './RollingNumber.module.css';

interface RollingNumberProps {
  value: number;
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const RollingNumber: React.FC<RollingNumberProps> = ({ value, className }) => {
  const rounded = Number.isFinite(value) ? Math.round(value) : 0;
  const isNegative = rounded < 0;
  const digitChars = String(Math.abs(rounded)).split('');

  return (
    <span className={`${styles.odometer} ${className || ''}`} aria-label={String(rounded)}>
      {isNegative && (
        <span className={styles.sign} aria-hidden="true">
          −
        </span>
      )}
      {digitChars.map((ch, idx) => {
        const d = Number(ch);
        // Key from the right (units, tens, hundreds) so 9 -> 10 rolls the units drum cleanly
        const placeKey = digitChars.length - 1 - idx;
        return (
          <span key={placeKey} className={styles.digitWindow} aria-hidden="true">
            <span
              className={styles.digitColumn}
              style={{ transform: `translateY(-${d * 10}%)` }}
            >
              {DIGITS.map((n) => (
                <span key={n} className={styles.digitCell}>
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};
