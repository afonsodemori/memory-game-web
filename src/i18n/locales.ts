/**
 * The live locales (docs/specs/i18n.md). A locale goes live in its first translation task
 * (docs/translation.md#taking-a-locale-live); English is the fallback and lives at the site root.
 */

export interface Locale {
  /** Two-letter code used in the URL: `/es/`. */
  code: string;
  /** BCP 47 tag for `<html lang>` and `Intl`. */
  tag: string;
  /** The language's own name, for the language menu. */
  name: string;
  /** Google Fonts family that draws the name in the social image. */
  ogFont: string;
}

export const LOCALES = [
  { code: 'en', tag: 'en-US', name: 'English', ogFont: 'Space Grotesk' },
  { code: 'es', tag: 'es-ES', name: 'Español', ogFont: 'Space Grotesk' },
  { code: 'pt', tag: 'pt-BR', name: 'Português', ogFont: 'Space Grotesk' },
  { code: 'fr', tag: 'fr-FR', name: 'Français', ogFont: 'Space Grotesk' },
  { code: 'it', tag: 'it-IT', name: 'Italiano', ogFont: 'Space Grotesk' },
  { code: 'ca', tag: 'ca-ES', name: 'Català', ogFont: 'Space Grotesk' },
  { code: 'el', tag: 'el-GR', name: 'Ελληνικά', ogFont: 'Noto Sans' },
  { code: 'zh', tag: 'zh-CN', name: '简体中文', ogFont: 'Noto Sans SC' },
  { code: 'hi', tag: 'hi-IN', name: 'हिन्दी', ogFont: 'Noto Sans Devanagari' },
  { code: 'ko', tag: 'ko-KR', name: '한국어', ogFont: 'Noto Sans KR' },
  { code: 'de', tag: 'de-DE', name: 'Deutsch', ogFont: 'Space Grotesk' },
  { code: 'ru', tag: 'ru-RU', name: 'Русский', ogFont: 'Noto Sans' },
  { code: 'ja', tag: 'ja-JP', name: '日本語', ogFont: 'Noto Sans JP' },
] as const satisfies readonly Locale[];

export type LocaleCode = (typeof LOCALES)[number]['code'];

export const DEFAULT_LOCALE: LocaleCode = 'en';

/** The `localStorage` key holding the language picked in the language menu. */
export const LOCALE_STORAGE_KEY = 'locale';

export function getLocale(code: string): Locale {
  const locale = LOCALES.find((l) => l.code === code);
  if (!locale) throw new Error(`Unknown locale "${code}".`);
  return locale;
}

/** The URL of `path` (unprefixed, starting with `/`) in a locale: `('es', '/')` → `/es/`, `('en', '/')` → `/`. */
export function localeUrl(code: string, path = '/'): string {
  return code === DEFAULT_LOCALE ? path : `/${code}${path}`;
}

/** The locale of a pathname and the path without its prefix: `/es/` → `{ code: 'es', path: '/' }`. */
export function splitLocale(pathname: string): { code: string; path: string } {
  const match = /^\/([a-z]{2})(\/.*|$)/.exec(pathname);
  if (match && match[1] !== DEFAULT_LOCALE && LOCALES.some((l) => l.code === match[1])) {
    return { code: match[1]!, path: match[2] || '/' };
  }
  return { code: DEFAULT_LOCALE, path: pathname };
}

/** `hreflang` value: the language alone, so every speaker is pointed at it; Chinese names its script. */
export function hreflang(locale: Locale): string {
  return locale.code === 'zh' ? 'zh-Hans' : locale.code;
}

/** Open Graph locale: `en-US` → `en_US`. */
export function ogLocale(tag: string): string {
  return tag.replace('-', '_');
}

/** `getStaticPaths` entries for a page in every live locale: English at the root, the others under `/<code>/`. */
export function localePaths() {
  return LOCALES.map((locale) => ({
    params: { locale: locale.code === DEFAULT_LOCALE ? undefined : locale.code },
    props: { locale: locale.code as LocaleCode },
  }));
}
