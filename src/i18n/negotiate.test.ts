import { afterEach, describe, expect, it, vi } from 'vitest';
import { pickLocale, redirectScript } from './negotiate';

const locales = [
  { code: 'en', tag: 'en-US' },
  { code: 'es', tag: 'es-ES' },
  { code: 'pt', tag: 'pt-BR' },
  { code: 'zh', tag: 'zh-CN' },
];

describe('pickLocale', () => {
  it('prefers the saved choice when it is live', () => {
    expect(pickLocale('es', ['pt-BR'], locales)).toBe('es');
    expect(pickLocale('en', ['es-ES'], locales)).toBe('en');
  });

  it('ignores a saved code that is not live', () => {
    expect(pickLocale('xx', ['es'], locales)).toBe('es');
  });

  it('takes the first browser language with a live locale', () => {
    expect(pickLocale(null, ['fi-FI', 'pt-BR', 'es-ES'], locales)).toBe('pt');
  });

  it('ignores the region', () => {
    expect(pickLocale(null, ['pt-PT'], locales)).toBe('pt');
    expect(pickLocale(null, ['es-MX'], locales)).toBe('es');
    expect(pickLocale(null, ['en-GB'], locales)).toBe('en');
    expect(pickLocale(null, ['zh'], locales)).toBe('zh');
  });

  it('matches the script: Traditional Chinese is not zh-CN', () => {
    expect(pickLocale(null, ['zh-TW'], locales)).toBeUndefined();
    expect(pickLocale(null, ['zh-Hant', 'es'], locales)).toBe('es');
  });

  it('is undefined when nothing matches', () => {
    expect(pickLocale(null, ['fi', 'sv'], locales)).toBeUndefined();
    expect(pickLocale(null, [], locales)).toBeUndefined();
  });

  it('skips tags it cannot read', () => {
    expect(pickLocale(null, ['not a tag!', 'es'], locales)).toBe('es');
  });
});

describe('redirectScript', () => {
  afterEach(() => vi.unstubAllGlobals());

  /** Runs the inline script with a fake browser and returns where it sent the page, if anywhere. */
  function run({ saved = null, languages }: { saved?: string | null; languages: string[] }) {
    const replace = vi.fn();
    vi.stubGlobal('localStorage', { getItem: () => saved });
    vi.stubGlobal('navigator', { languages, language: languages[0] });
    vi.stubGlobal('location', { search: '?a=1', hash: '#b', replace });
    new Function(redirectScript(locales, 'en', 'locale'))();
    return replace.mock.calls[0]?.[0];
  }

  it('sends the page to the browser language, keeping the query and hash', () => {
    expect(run({ languages: ['es-ES'] })).toBe('/es/?a=1#b');
  });

  it('stays on English', () => {
    expect(run({ languages: ['en-US', 'es'] })).toBeUndefined();
    expect(run({ saved: 'en', languages: ['es'] })).toBeUndefined();
    expect(run({ languages: ['fi'] })).toBeUndefined();
  });

  it('follows the saved choice', () => {
    expect(run({ saved: 'pt', languages: ['en-US'] })).toBe('/pt/?a=1#b');
  });

  it('works when storage is blocked', () => {
    const replace = vi.fn();
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('SecurityError');
      },
    });
    vi.stubGlobal('navigator', { languages: ['es'] });
    vi.stubGlobal('location', { search: '', hash: '', replace });
    new Function(redirectScript(locales, 'en', 'locale'))();
    expect(replace).toHaveBeenCalledWith('/es/');
  });
});
