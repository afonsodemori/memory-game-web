/** The turn rules: flip two cards per turn; a pair stays face up, a mismatch turns back face down. */

export type CardState = 'down' | 'up' | 'matched';

export interface Card {
  face: string;
  state: CardState;
}

export interface Game {
  readonly cards: readonly Card[];
  /** Cards face up in the current turn, in the order they were flipped. Two means a mismatch on show. */
  readonly open: readonly number[];
  /** Turns played: one per two cards flipped. */
  readonly moves: number;
}

export function newGame(faces: readonly string[]): Game {
  return { cards: faces.map((face) => ({ face, state: 'down' })), open: [], moves: 0 };
}

/**
 * Turns card `index` face up. Does nothing if that card isn't face down.
 * A mismatch still on show turns back first. The second card of a turn counts a move,
 * and if it matches the first, both stay face up as matched.
 */
export function flip(game: Game, index: number): Game {
  if (game.cards[index]?.state !== 'down') return game;

  let { cards, open, moves } = hideMismatch(game);
  cards = setState(cards, [index], 'up');
  open = [...open, index];

  if (open.length === 2) {
    moves++;
    const [first, second] = open as [number, number];
    if (cards[first].face === cards[second].face) {
      cards = setState(cards, open, 'matched');
      open = [];
    }
  }
  return { cards, open, moves };
}

/** Whether two unmatched cards are face up, waiting to turn back. */
export function hasMismatch(game: Game): boolean {
  return game.open.length === 2;
}

/** Turns a mismatch on show back face down. */
export function hideMismatch(game: Game): Game {
  if (!hasMismatch(game)) return game;
  return { ...game, cards: setState(game.cards, game.open, 'down'), open: [] };
}

export function isWon(game: Game): boolean {
  return game.cards.length > 0 && game.cards.every((card) => card.state === 'matched');
}

function setState(cards: readonly Card[], indexes: readonly number[], state: CardState): Card[] {
  return cards.map((card, i) => (indexes.includes(i) ? { ...card, state } : card));
}
