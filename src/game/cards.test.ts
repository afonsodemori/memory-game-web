import { describe, expect, it, vi } from 'vitest';
import { CATALOG_URL, cardUrl, labelFromSlug, loadCategories, parseCategories } from './cards';

describe('parseCategories', () => {
  it('reads each category and its cards', () => {
    const json = [
      { category: 'animals', cards: ['bee.jpg', 'fox.jpg'] },
      { category: 'flags', cards: ['japan.jpg'] },
    ];
    expect(parseCategories(json)).toEqual([
      { slug: 'animals', cards: ['bee.jpg', 'fox.jpg'] },
      { slug: 'flags', cards: ['japan.jpg'] },
    ]);
  });

  it('skips malformed entries', () => {
    const json = [
      null,
      'animals',
      { cards: ['bee.jpg'] },
      { category: '', cards: ['bee.jpg'] },
      { category: 'flags' },
      { category: 'flags', cards: 'japan.jpg' },
      { category: 'animals', cards: ['bee.jpg'] },
    ];
    expect(parseCategories(json)).toEqual([{ slug: 'animals', cards: ['bee.jpg'] }]);
  });

  it('skips card names that are not text', () => {
    const json = [{ category: 'animals', cards: ['bee.jpg', 7, null, ' ', 'fox.jpg'] }];
    expect(parseCategories(json)).toEqual([{ slug: 'animals', cards: ['bee.jpg', 'fox.jpg'] }]);
  });

  it('throws when the catalog is not a list', () => {
    expect(() => parseCategories({ category: 'animals' })).toThrow();
    expect(() => parseCategories(null)).toThrow();
  });
});

describe('loadCategories', () => {
  it('fetches and parses the catalog', async () => {
    const fetchFn = vi.fn(async () => Response.json([{ category: 'animals', cards: ['bee.jpg'] }]));
    await expect(loadCategories(fetchFn)).resolves.toEqual([{ slug: 'animals', cards: ['bee.jpg'] }]);
    expect(fetchFn).toHaveBeenCalledWith(CATALOG_URL);
  });

  it('throws on a non-OK response', async () => {
    const fetchFn = vi.fn(async () => new Response('Not found', { status: 404 }));
    await expect(loadCategories(fetchFn)).rejects.toThrow('404');
  });

  it('throws on a body that is not JSON', async () => {
    const fetchFn = vi.fn(async () => new Response('<html>'));
    await expect(loadCategories(fetchFn)).rejects.toThrow();
  });
});

describe('cardUrl', () => {
  it('builds the image URL from the category and the file', () => {
    expect(cardUrl('animals', 'bee.jpg')).toBe('https://cdn.memory-game.afonso.dev/cards/animals/bee.jpg');
  });

  it('escapes characters that are not safe in a path', () => {
    expect(cardUrl('a/b', 'c d.jpg')).toBe('https://cdn.memory-game.afonso.dev/cards/a%2Fb/c%20d.jpg');
  });
});

describe('labelFromSlug', () => {
  it.each([
    ['animals', 'Animals'],
    ['bee.jpg', 'Bee'],
    ['polar-bear.jpg', 'Polar Bear'],
    ['united-kingdom.jpg', 'United Kingdom'],
    ['sea_turtle.png', 'Sea Turtle'],
  ])('%s → %s', (slug, label) => {
    expect(labelFromSlug(slug)).toBe(label);
  });
});
