import { describe, expect, it } from 'vitest';
import { createTranslator, splitName } from './translate';

describe('createTranslator', () => {
  const t = createTranslator('en-US', {
    'game.winSummary': '{moves, plural, one {# move} other {# moves}} in {time}.',
    'game.cardDown': 'Card {number, number}',
    'game.loadError': "Couldn't load the <cards>.",
  });

  it('formats plurals and numbers for the locale', () => {
    expect(t('game.winSummary', { moves: 1, time: '0:05' })).toBe('1 move in 0:05.');
    expect(t('game.winSummary', { moves: 1234, time: '75:03' })).toBe('1,234 moves in 75:03.');
    expect(t('game.cardDown', { number: 3 })).toBe('Card 3');
  });

  it('keeps apostrophes and angle brackets as text', () => {
    expect(t('game.loadError')).toBe("Couldn't load the <cards>.");
  });

  it('uses the plural rules and number format of its locale', () => {
    const ru = createTranslator('ru-RU', {
      'game.winSummary': '{moves, plural, one {# ход} few {# хода} many {# ходов} other {# хода}} за {time}.',
    });
    expect([1, 2, 5, 21, 1000].map((moves) => ru('game.winSummary', { moves, time: '1:00' }))).toEqual([
      '1 ход за 1:00.',
      '2 хода за 1:00.',
      '5 ходов за 1:00.',
      '21 ход за 1:00.',
      '1 000 ходов за 1:00.',
    ]);
  });

  it('throws on a message it was not given', () => {
    expect(() => t('game.retry')).toThrow('Missing message "game.retry"');
  });
});

describe('splitName', () => {
  it('splits the name around its accent', () => {
    expect(splitName('Memory Game', 'Game')).toEqual({ before: 'Memory ', accent: 'Game', after: '' });
    expect(splitName('记忆翻牌', '翻牌')).toEqual({ before: '记忆', accent: '翻牌', after: '' });
  });

  it('is one color without an accent, or with one not in the name', () => {
    expect(splitName('Juego de memoria', undefined)).toEqual({ before: 'Juego de memoria', accent: '', after: '' });
    expect(splitName('Juego de memoria', 'Game')).toEqual({ before: 'Juego de memoria', accent: '', after: '' });
  });
});
