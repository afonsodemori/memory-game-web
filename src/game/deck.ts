/** A random number in [0, 1), like `Math.random`. Tests pass a fixed sequence. */
export type Random = () => number;

/** A shuffled copy of `items` (Fisher–Yates). */
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * The faces of a new game: shuffles the category's cards, keeps `pairs` of them and drops the rest,
 * then puts each kept card in twice and shuffles again.
 */
export function deal(cards: readonly string[], pairs: number, random: Random = Math.random): string[] {
  if (pairs > cards.length) throw new Error(`Can't deal ${pairs} pairs from ${cards.length} cards.`);
  const picked = shuffle(cards, random).slice(0, pairs);
  return shuffle([...picked, ...picked], random);
}
