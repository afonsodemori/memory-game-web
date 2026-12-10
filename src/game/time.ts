/** Elapsed time as `m:ss`: `0:07`, `12:30`, `75:03`. Minutes don't roll over into hours. */
export function formatTime(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
