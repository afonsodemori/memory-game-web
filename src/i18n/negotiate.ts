/** Picks the language for a visit to `/` (docs/specs/i18n.md#language-choice). */

/**
 * The locale code to show: the saved choice if it is a live locale, else the first browser language
 * whose language and script match a live locale (the region doesn't matter: pt-PT → pt; zh-TW is
 * Traditional Chinese, so it doesn't match zh-CN). `undefined` when nothing matches.
 *
 * It runs inline in `<head>` (`redirectScript`), serialized with `toString()`: keep it self-contained,
 * with no imports and no references outside its body.
 */
export function pickLocale(
  saved: string | null,
  languages: readonly string[],
  locales: readonly { code: string; tag: string }[],
): string | undefined {
  if (saved && locales.some((l) => l.code === saved)) return saved;
  const key = (tag: string) => {
    try {
      const { language, script } = new Intl.Locale(tag).maximize();
      return `${language}-${script ?? ''}`;
    } catch {
      return '';
    }
  };
  for (const language of languages) {
    const wanted = key(language);
    const match = wanted && locales.find((l) => key(l.tag) === wanted);
    if (match) return match.code;
  }
  return undefined;
}

/**
 * The inline script for `/`: when the saved or browser language is another live locale, replaces the
 * page with that locale's, keeping the query and the hash. It runs before the page paints.
 */
export function redirectScript(
  locales: readonly { code: string; tag: string }[],
  defaultCode: string,
  storageKey: string,
): string {
  return `(() => {
  let saved = null;
  try { saved = localStorage.getItem(${JSON.stringify(storageKey)}); } catch {}
  const code = (${pickLocale.toString()})(saved, navigator.languages || [navigator.language], ${JSON.stringify(locales)});
  if (code && code !== ${JSON.stringify(defaultCode)}) location.replace('/' + code + '/' + location.search + location.hash);
})();`;
}
