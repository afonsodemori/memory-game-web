import IntlMessageFormat from 'intl-messageformat';
import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, getLocale, LOCALES } from './locales';
import { messagesFor, resolveMessages, scriptJson, SOURCE, TRANSLATIONS } from './messages';
import type { MessageKey } from './translate';

/** Argument names of an ICU message, including those inside plural and select branches. */
function argumentsOf(message: string, tag: string): string[] {
  const names = new Set<string>();
  const walk = (elements: ReturnType<IntlMessageFormat['getAst']>) => {
    for (const element of elements) {
      if ('value' in element && element.type !== 0 && typeof element.value === 'string') {
        names.add(element.value);
      }
      if ('options' in element) for (const option of Object.values(element.options)) walk(option.value);
      if ('children' in element) walk(element.children);
    }
  };
  walk(new IntlMessageFormat(message, tag, undefined, { ignoreTag: true }).getAst());
  return [...names].sort();
}

describe('argumentsOf', () => {
  it('finds placeholders, plural ones and those inside branches', () => {
    expect(argumentsOf('{moves, plural, one {# move} other {# moves by {name}}} in {time, number}.', 'en')).toEqual([
      'moves',
      'name',
      'time',
    ]);
    expect(argumentsOf('No placeholders', 'en')).toEqual([]);
  });
});

const graphemes = (text: string) =>
  [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].length;

describe('locale files', () => {
  it('exist for every live locale, and only for live ones', () => {
    const live = LOCALES.map((l) => l.code).filter((code) => code !== DEFAULT_LOCALE);
    expect(Object.keys(TRANSLATIONS).sort()).toEqual(live.sort());
  });
});

describe.each(LOCALES.map((l) => [l.code, l.tag] as const))('%s messages', (code, tag) => {
  const own: Partial<Record<MessageKey, string>> = code === DEFAULT_LOCALE ? SOURCE : TRANSLATIONS[code]!;
  const resolved = resolveMessages(code);

  it('only use keys English has', () => {
    const unknown = Object.keys(own).filter((key) => !(key in SOURCE));
    expect(unknown).toEqual([]);
  });

  it('parse, with the same placeholders as English', () => {
    for (const [key, message] of Object.entries(own) as [MessageKey, string][]) {
      expect(argumentsOf(message, tag), key).toEqual(argumentsOf(SOURCE[key], 'en-US'));
    }
  });

  it('accent a part of the name', () => {
    if (own['app.nameAccent'] !== undefined) expect(resolved['app.name']).toContain(own['app.nameAccent']);
  });

  it('keep the short name within 12 characters', () => {
    expect(graphemes(resolved['app.shortName'])).toBeLessThanOrEqual(12);
  });

  it('have a tag Intl reads', () => {
    expect(new Intl.NumberFormat(getLocale(code).tag).resolvedOptions().locale).toBeTruthy();
  });
});

describe('resolveMessages', () => {
  it('has every English key', () => {
    expect(Object.keys(resolveMessages(DEFAULT_LOCALE)).sort()).toEqual(Object.keys(SOURCE).sort());
  });
});

describe('messagesFor', () => {
  it('keeps the keys with the given prefixes', () => {
    const messages = messagesFor(DEFAULT_LOCALE, ['game.']);
    expect(Object.keys(messages).length).toBeGreaterThan(0);
    expect(Object.keys(messages).every((key) => key.startsWith('game.'))).toBe(true);
  });
});

describe('scriptJson', () => {
  it('cannot close a script tag', () => {
    expect(scriptJson({ a: '</script>' })).toBe('{"a":"\\u003c/script>"}');
    expect(JSON.parse(scriptJson({ a: '</script>' }))).toEqual({ a: '</script>' });
  });
});
