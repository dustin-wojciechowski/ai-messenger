const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;
const WEEK = 604_800_000;

/**
 * Format a timestamp into a human-friendly relative string.
 *
 *  - < 1 min  → "now"
 *  - < 60 min → "5m"
 *  - < 24 h   → "3h"
 *  - < 7 d    → "Tue"
 *  - else     → "Jan 5"
 */
export function relativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;

  if (diff < MINUTE) return 'now';
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h`;
  if (diff < WEEK) {
    return new Date(timestamp).toLocaleDateString('en-US', { weekday: 'short' });
  }
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Generate a unique-enough ID for messages & chats. */
export function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
