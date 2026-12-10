/** The card catalog on the CDN: categories of square card images, listed in `all.json`. */

export const CARDS_URL = 'https://cdn.memory-game.afonso.dev/cards/';
export const CATALOG_URL = `${CARDS_URL}all.json`;
export const CARD_BACK_URL = `${CARDS_URL}card-back.svg`;
export const CARD_BACK_ON_DARK_URL = `${CARDS_URL}card-back-on-dark.svg`;

export interface Category {
  /** Folder name on the CDN, e.g. `animals`. */
  slug: string;
  /** Image file names in that folder, e.g. `bee.jpg`. */
  cards: string[];
}

/**
 * Reads `all.json`: `[{ "category": "animals", "cards": ["bee.jpg", …] }, …]`.
 * Skips malformed entries and card names; throws if the catalog isn't a list.
 */
export function parseCategories(json: unknown): Category[] {
  if (!Array.isArray(json)) throw new Error('The card catalog is not a list.');

  return json.flatMap((entry: unknown) => {
    if (typeof entry !== 'object' || entry === null) return [];
    const { category, cards } = entry as Record<string, unknown>;
    if (!isName(category) || !Array.isArray(cards)) return [];
    return [{ slug: category, cards: cards.filter(isName) }];
  });
}

/** Fetches and parses the catalog. Throws on a network error, a non-OK response or an unreadable body. */
export async function loadCategories(fetchFn: typeof fetch = fetch): Promise<Category[]> {
  const response = await fetchFn(CATALOG_URL);
  if (!response.ok) throw new Error(`The card catalog returned HTTP ${response.status}.`);
  return parseCategories(await response.json());
}

export function cardUrl(slug: string, file: string): string {
  return `${CARDS_URL}${encodeURIComponent(slug)}/${encodeURIComponent(file)}`;
}

/** A display name from a slug or file name: `polar-bear.jpg` → "Polar Bear", `animals` → "Animals". */
export function labelFromSlug(slug: string): string {
  return slug
    .replace(/\.[a-z0-9]+$/i, '')
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function isName(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}
