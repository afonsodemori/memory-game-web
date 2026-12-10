import { describe, expect, it } from 'vitest';
import { formatTime } from './time';

describe('formatTime', () => {
  it.each([
    [0, '0:00'],
    [999, '0:00'],
    [7_000, '0:07'],
    [59_999, '0:59'],
    [60_000, '1:00'],
    [750_000, '12:30'],
    [4_503_000, '75:03'],
  ])('%d ms → %s', (ms, text) => {
    expect(formatTime(ms)).toBe(text);
  });

  it('shows no negative time', () => {
    expect(formatTime(-500)).toBe('0:00');
  });
});
