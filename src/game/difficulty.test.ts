import { describe, expect, it } from 'vitest';
import type { Category } from './cards';
import { DEFAULT_DIFFICULTY_ID, DIFFICULTIES, fits, gridShape, isPlayable, pairs } from './difficulty';

const byId = (id: string) => DIFFICULTIES.find((difficulty) => difficulty.id === id)!;
const category = (size: number): Category => ({
  slug: 'test',
  cards: Array.from({ length: size }, (_, i) => `${i}.jpg`),
});

describe('DIFFICULTIES', () => {
  it('lists the grids from easiest to hardest', () => {
    expect(DIFFICULTIES.map((d) => [d.name, d.short * d.long])).toEqual([
      ['Easy', 12],
      ['Medium', 16],
      ['Hard', 24],
      ['Expert', 36],
      ['Insane', 48],
    ]);
  });

  it('has the default among them', () => {
    expect(byId(DEFAULT_DIFFICULTY_ID)).toBeDefined();
  });
});

describe('pairs', () => {
  it('is half the cards on the grid', () => {
    expect(DIFFICULTIES.map(pairs)).toEqual([6, 8, 12, 18, 24]);
  });
});

describe('fits', () => {
  it('needs one card per pair', () => {
    expect(fits(byId('hard'), category(12))).toBe(true);
    expect(fits(byId('hard'), category(11))).toBe(false);
  });
});

describe('isPlayable', () => {
  it('needs enough cards for the easiest grid', () => {
    expect(isPlayable(category(6))).toBe(true);
    expect(isPlayable(category(5))).toBe(false);
    expect(isPlayable(category(0))).toBe(false);
  });
});

describe('gridShape', () => {
  it('runs the long side down in portrait', () => {
    expect(gridShape(byId('easy'), false)).toEqual({ cols: 3, rows: 4 });
  });

  it('runs the long side across in landscape', () => {
    expect(gridShape(byId('easy'), true)).toEqual({ cols: 4, rows: 3 });
  });

  it('keeps square grids square', () => {
    expect(gridShape(byId('medium'), true)).toEqual({ cols: 4, rows: 4 });
  });
});
