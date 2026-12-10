// @ts-check
// Lists, for each translation in src/i18n/messages/, the keys it is missing compared with English
// (docs/translation.md#planning-translations). Run `npm run i18n:status`.
import { readdir, readFile } from 'node:fs/promises';

const dir = new URL('../src/i18n/messages/', import.meta.url);
/** @param {string} file */
const read = async (file) => JSON.parse(await readFile(new URL(file, dir), 'utf8'));

const english = Object.keys(await read('en.json'));
const files = (await readdir(dir)).filter((file) => file.endsWith('.json') && file !== 'en.json').sort();

console.log(`en: ${english.length} keys (source)`);
for (const file of files) {
  const keys = new Set(Object.keys(await read(file)));
  const missing = english.filter((key) => !keys.has(key));
  const unknown = [...keys].filter((key) => !english.includes(key));
  const code = file.replace(/\.json$/, '');
  console.log(`${code}: ${missing.length === 0 ? 'complete' : `${missing.length} missing`}`);
  for (const key of missing) console.log(`  - ${key}`);
  for (const key of unknown) console.log(`  ! ${key} is not in en.json: delete it`);
}
if (files.length === 0) console.log('No translations yet: see docs/translation.md#taking-a-locale-live.');
