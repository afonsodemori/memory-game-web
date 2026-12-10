import { describe, expect, it } from 'vitest';
import { deal, shuffle, type Random } from './deck';

/** A repeatable pseudo-random sequence (mulberry32). */
function seeded(seed: number): Random {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cards = Array.from({ length: 30 }, (_, i) => `card-${i}.jpg`);

describe('shuffle', () => {
  it('returns the same items in a new array, leaving the input alone', () => {
    const input = ['a', 'b', 'c', 'd', 'e'];
    const result = shuffle(input, seeded(1));
    expect(result).not.toBe(input);
    expect([...result].sort()).toEqual(input);
    expect(input).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('is repeatable with the same random sequence', () => {
    expect(shuffle(cards, seeded(7))).toEqual(shuffle(cards, seeded(7)));
  });

  it('changes the order', () => {
    expect(shuffle(cards, seeded(7))).not.toEqual(cards);
  });

  it('handles empty and single-item lists', () => {
    expect(shuffle([], seeded(1))).toEqual([]);
    expect(shuffle(['a'], seeded(1))).toEqual(['a']);
  });
});

describe('deal', () => {
  it('deals each picked card twice', () => {
    const faces = deal(cards, 8, seeded(3));
    expect(faces).toHaveLength(16);
    const counts = new Map<string, number>();
    for (const face of faces) counts.set(face, (counts.get(face) ?? 0) + 1);
    expect(counts.size).toBe(8);
    expect([...counts.values()].every((count) => count === 2)).toBe(true);
  });

  it('deals only cards from the category', () => {
    expect(deal(cards, 8, seeded(3)).every((face) => cards.includes(face))).toBe(true);
  });

  it('picks different cards for different random sequences', () => {
    const picked = (seed: number) => new Set(deal(cards, 6, seeded(seed)));
    expect(picked(1)).not.toEqual(picked(2));
  });

  it('can use every card', () => {
    expect(new Set(deal(cards, 30, seeded(5)))).toEqual(new Set(cards));
  });

  it('throws when the category is too small', () => {
    expect(() => deal(cards, 31)).toThrow();
  });
});
