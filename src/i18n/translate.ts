/**
 * Formats ICU messages (docs/translation.md). Safe to import from client scripts:
 * it holds no messages itself; pages hand it the resolved messages of their locale.
 */
import IntlMessageFormat from 'intl-messageformat';
import type en from './messages/en.json';

export type MessageKey = keyof typeof en;
/** Messages of one locale: every key, after falling back to English. */
export type Messages = Record<MessageKey, string>;
export type MessageValues = Record<string, string | number>;
export type Translate = (key: MessageKey, values?: MessageValues) => string;

/** A `t()` that formats `messages` for the BCP 47 `tag`, caching one formatter per key. */
export function createTranslator(tag: string, messages: Partial<Messages>): Translate {
  const formats = new Map<MessageKey, IntlMessageFormat>();
  return (key, values) => {
    let format = formats.get(key);
    if (!format) {
      const message = messages[key];
      if (message === undefined) throw new Error(`Missing message "${key}".`);
      // ignoreTag: messages have no rich-text tags, so "<" is plain text.
      format = new IntlMessageFormat(message, tag, undefined, { ignoreTag: true });
      formats.set(key, format);
    }
    return format.format(values) as string;
  };
}

/** The name split around its accent, for the two-color name. No accent, or one not in the name: one color. */
export function splitName(name: string, accent: string | undefined): { before: string; accent: string; after: string } {
  const at = accent ? name.indexOf(accent) : -1;
  if (!accent || at === -1) return { before: name, accent: '', after: '' };
  return { before: name.slice(0, at), accent, after: name.slice(at + accent.length) };
}
