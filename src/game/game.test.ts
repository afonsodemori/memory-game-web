import { describe, expect, it } from 'vitest';
import { flip, hasMismatch, hideMismatch, isWon, newGame, type Game } from './game';

// Indexes: bee 0 and 2, fox 1 and 3.
const start = () => newGame(['bee', 'fox', 'bee', 'fox']);
const states = (game: Game) => game.cards.map((card) => card.state);
const play = (game: Game, ...indexes: number[]) => indexes.reduce(flip, game);

describe('newGame', () => {
  it('deals every card face down, with no moves', () => {
    const game = start();
    expect(game.cards.map((card) => card.face)).toEqual(['bee', 'fox', 'bee', 'fox']);
    expect(states(game)).toEqual(['down', 'down', 'down', 'down']);
    expect(game.open).toEqual([]);
    expect(game.moves).toBe(0);
  });
});

describe('flip', () => {
  it('turns the first card of a turn face up without counting a move', () => {
    const game = flip(start(), 0);
    expect(states(game)).toEqual(['up', 'down', 'down', 'down']);
    expect(game.open).toEqual([0]);
    expect(game.moves).toBe(0);
  });

  it('keeps a matching pair face up and counts a move', () => {
    const game = play(start(), 0, 2);
    expect(states(game)).toEqual(['matched', 'down', 'matched', 'down']);
    expect(game.open).toEqual([]);
    expect(game.moves).toBe(1);
    expect(hasMismatch(game)).toBe(false);
  });

  it('leaves a mismatch on show and counts a move', () => {
    const game = play(start(), 0, 1);
    expect(states(game)).toEqual(['up', 'up', 'down', 'down']);
    expect(game.open).toEqual([0, 1]);
    expect(game.moves).toBe(1);
    expect(hasMismatch(game)).toBe(true);
  });

  it('turns a mismatch back before flipping the next card', () => {
    const game = play(start(), 0, 1, 2);
    expect(states(game)).toEqual(['down', 'down', 'up', 'down']);
    expect(game.open).toEqual([2]);
    expect(game.moves).toBe(1);
  });

  it('ignores a card already face up in this turn', () => {
    const game = flip(start(), 0);
    expect(flip(game, 0)).toBe(game);
  });

  it('ignores a card of the mismatch on show', () => {
    const game = play(start(), 0, 1);
    expect(flip(game, 1)).toBe(game);
  });

  it('ignores a matched card', () => {
    const game = play(start(), 0, 2);
    expect(flip(game, 0)).toBe(game);
  });

  it('ignores an index off the board', () => {
    const game = start();
    expect(flip(game, 4)).toBe(game);
    expect(flip(game, -1)).toBe(game);
  });

  it('leaves the previous state untouched', () => {
    const game = start();
    flip(game, 0);
    expect(states(game)).toEqual(['down', 'down', 'down', 'down']);
  });
});

describe('hideMismatch', () => {
  it('turns a mismatch back face down', () => {
    const game = hideMismatch(play(start(), 0, 1));
    expect(states(game)).toEqual(['down', 'down', 'down', 'down']);
    expect(game.open).toEqual([]);
    expect(game.moves).toBe(1);
  });

  it('does nothing without a mismatch', () => {
    const game = flip(start(), 0);
    expect(hideMismatch(game)).toBe(game);
  });
});

describe('isWon', () => {
  it('is won once every pair is matched', () => {
    const almost = play(start(), 0, 1, 2, 0);
    expect(isWon(almost)).toBe(false);
    const won = play(almost, 1, 3);
    expect(isWon(won)).toBe(true);
    expect(won.moves).toBe(3);
  });

  it('is not won with no cards', () => {
    expect(isWon(newGame([]))).toBe(false);
  });
});
