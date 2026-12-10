/**
 * Every locale's messages, for pages and endpoints at build time. Client scripts don't import this
 * module: it bundles every locale. Pages embed the subset a script needs (`messagesFor`).
 */
import { DEFAULT_LOCALE, getLocale } from './locales';
import en from './messages/en.json';
import { createTranslator, type Messages, type Translate } from './translate';

/** English, the source and fallback: `en.json` holds a message and an optional note for translators per key. */
export const SOURCE = Object.fromEntries(Object.entries(en).map(([key, { message }]) => [key, message])) as Messages;

/** Translations by locale code, from `messages/<code>.json`: flat `{ key: message }`, possibly missing keys. */
export const TRANSLATIONS: Record<string, Partial<Messages>> = Object.fromEntries(
  Object.entries(
    import.meta.glob<Partial<Messages>>(['./messages/*.json', '!./messages/en.json'], {
      eager: true,
      import: 'default',
    }),
  ).map(([file, messages]) => [file.replace(/^.*\/(.+)\.json$/, '$1'), messages]),
);

/** A locale's messages, each key falling back to English when it isn't translated yet. */
export function resolveMessages(code: string): Messages {
  return code === DEFAULT_LOCALE ? SOURCE : { ...SOURCE, ...TRANSLATIONS[code] };
}

export function getTranslator(code: string): Translate {
  return createTranslator(getLocale(code).tag, resolveMessages(code));
}

/** The resolved messages whose keys start with one of `prefixes`, for a client script. */
export function messagesFor(code: string, prefixes: readonly string[]): Partial<Messages> {
  return Object.fromEntries(
    Object.entries(resolveMessages(code)).filter(([key]) => prefixes.some((prefix) => key.startsWith(prefix))),
  ) as Partial<Messages>;
}

/** JSON for a `<script type="application/json">`: `<` is escaped, so the text can't close the tag. */
export function scriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
