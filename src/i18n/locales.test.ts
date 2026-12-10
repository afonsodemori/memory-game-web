import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, getLocale, hreflang, LOCALES, localePaths, localeUrl, ogLocale, splitLocale } from './locales';

describe('LOCALES', () => {
  it('starts with English, the default', () => {
    expect(LOCALES[0].code).toBe(DEFAULT_LOCALE);
  });

  it('uses unique two-letter codes and valid tags whose language is the code', () => {
    expect(new Set(LOCALES.map((l) => l.code)).size).toBe(LOCALES.length);
    for (const { code, tag } of LOCALES) {
      expect(code).toMatch(/^[a-z]{2}$/);
      expect(new Intl.Locale(tag).language).toBe(code);
    }
  });
});

describe('localeUrl', () => {
  it('puts English at the root and the others under their code', () => {
    expect(localeUrl('en')).toBe('/');
    expect(localeUrl('en', '/og-image.png')).toBe('/og-image.png');
    expect(localeUrl('es')).toBe('/es/');
    expect(localeUrl('es', '/og-image.png')).toBe('/es/og-image.png');
  });
});

describe('splitLocale', () => {
  it('reads the locale prefix of a live locale', () => {
    expect(splitLocale('/')).toEqual({ code: 'en', path: '/' });
    expect(splitLocale('/about/')).toEqual({ code: 'en', path: '/about/' });
    expect(splitLocale('/es/')).toEqual({ code: 'es', path: '/' });
    expect(splitLocale('/es')).toEqual({ code: 'es', path: '/' });
    expect(splitLocale('/es/og-image.png')).toEqual({ code: 'es', path: '/og-image.png' });
  });

  it('leaves paths that start with an unknown code alone', () => {
    expect(splitLocale('/xx/')).toEqual({ code: 'en', path: '/xx/' });
  });
});

describe('getLocale', () => {
  it('throws on an unknown code', () => {
    expect(getLocale('en').tag).toBe('en-US');
    expect(() => getLocale('xx')).toThrow('Unknown locale');
  });
});

describe('hreflang and ogLocale', () => {
  it('name the language, and Chinese its script', () => {
    expect(hreflang({ code: 'es', tag: 'es-ES', name: 'Español', ogFont: '' })).toBe('es');
    expect(hreflang({ code: 'zh', tag: 'zh-CN', name: '简体中文', ogFont: '' })).toBe('zh-Hans');
    expect(ogLocale('pt-BR')).toBe('pt_BR');
  });
});

describe('localePaths', () => {
  it('builds English at the root', () => {
    expect(localePaths()[0]).toEqual({ params: { locale: undefined }, props: { locale: 'en' } });
  });
});
