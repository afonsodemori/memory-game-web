import type { Category } from './cards';

/** A grid size. Grids are stored by their short and long sides, so they can be laid out either way. */
export interface Difficulty {
  id: string;
  name: string;
  short: number;
  long: number;
}

/** From easiest to hardest. */
export const DIFFICULTIES: readonly Difficulty[] = [
  { id: 'easy', name: 'Easy', short: 3, long: 4 },
  { id: 'medium', name: 'Medium', short: 4, long: 4 },
  { id: 'hard', name: 'Hard', short: 4, long: 6 },
  { id: 'expert', name: 'Expert', short: 6, long: 6 },
  { id: 'insane', name: 'Insane', short: 6, long: 8 },
];

export const DEFAULT_DIFFICULTY_ID = 'medium';

export function pairs(difficulty: Difficulty): number {
  return (difficulty.short * difficulty.long) / 2;
}

/** Whether the category has a different card for every pair of the grid. */
export function fits(difficulty: Difficulty, category: Category): boolean {
  return pairs(difficulty) <= category.cards.length;
}

/** Whether the category has enough cards for at least the easiest grid. */
export function isPlayable(category: Category): boolean {
  return DIFFICULTIES.some((difficulty) => fits(difficulty, category));
}

/** Columns and rows: the long side runs across in landscape and down in portrait. */
export function gridShape(difficulty: Difficulty, landscape: boolean): { cols: number; rows: number } {
  const { short, long } = difficulty;
  return landscape ? { cols: long, rows: short } : { cols: short, rows: long };
}
