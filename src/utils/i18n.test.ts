import { describe, expect, it } from 'vitest';
import {
  SUPPORTED_LANGUAGES,
  countryCodeToLanguage,
  getLanguageMeta,
  getTranslation,
  isSupportedLanguage,
  timezoneToCountryCode,
} from './i18n';
import { getUiStrings } from './uiLocales';

describe('i18n & IP country language mapping', () => {
  it('supports all 12 configured languages with valid dictionaries', () => {
    expect(SUPPORTED_LANGUAGES).toHaveLength(12);
    for (const meta of SUPPORTED_LANGUAGES) {
      expect(isSupportedLanguage(meta.code)).toBe(true);
      const t = getTranslation(meta.code);
      const ui = getUiStrings(meta.code);
      expect(t.navOverview.length).toBeGreaterThan(0);
      expect(t.days).toHaveLength(7);
      expect(t.months).toHaveLength(12);
      expect(ui.nowcastTitle.length).toBeGreaterThan(0);
      expect(ui.ensembleTitle.length).toBeGreaterThan(0);
    }
  });

  it('maps visitor country codes to the right regional language', () => {
    expect(countryCodeToLanguage('ID')).toBe('id');
    expect(countryCodeToLanguage('MY')).toBe('ms');
    expect(countryCodeToLanguage('JP')).toBe('ja');
    expect(countryCodeToLanguage('KR')).toBe('ko');
    expect(countryCodeToLanguage('CN')).toBe('zh');
    expect(countryCodeToLanguage('SA')).toBe('ar');
    expect(countryCodeToLanguage('ES')).toBe('es');
    expect(countryCodeToLanguage('FR')).toBe('fr');
    expect(countryCodeToLanguage('DE')).toBe('de');
    expect(countryCodeToLanguage('BR')).toBe('pt');
    expect(countryCodeToLanguage('RU')).toBe('ru');
    expect(countryCodeToLanguage('US')).toBe('en');
  });

  it('falls back to Accept-Language when country code is missing', () => {
    expect(countryCodeToLanguage(null, 'ja-JP,ja;q=0.9,en;q=0.8')).toBe('ja');
    expect(countryCodeToLanguage('', 'ar-SA,ar;q=0.9')).toBe('ar');
    expect(countryCodeToLanguage(undefined, 'xx-YY')).toBe('en');
  });

  it('marks Arabic as RTL and others as LTR', () => {
    expect(getLanguageMeta('ar').dir).toBe('rtl');
    expect(getLanguageMeta('id').dir).toBe('ltr');
    expect(getLanguageMeta('ja').dir).toBe('ltr');
  });

  it('maps major IANA timezones to country codes', () => {
    expect(timezoneToCountryCode('Asia/Jakarta')).toBe('ID');
    expect(timezoneToCountryCode('Asia/Tokyo')).toBe('JP');
    expect(timezoneToCountryCode('Asia/Seoul')).toBe('KR');
    expect(timezoneToCountryCode('Europe/Paris')).toBe('FR');
    expect(timezoneToCountryCode('Asia/Riyadh')).toBe('SA');
  });
});
