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

/**
 * Check if two timestamps are on different days.
 */
export function isDifferentDay(t1: number, t2: number): boolean {
  const d1 = new Date(t1);
  const d2 = new Date(t2);
  return d1.getFullYear() !== d2.getFullYear() ||
    d1.getMonth() !== d2.getMonth() ||
    d1.getDate() !== d2.getDate();
}

/**
 * Format a timestamp as a date header string.
 *  - Today → "Today"
 *  - Yesterday → "Yesterday"
 *  - This year → "Tuesday, January 5"
 *  - Older → "January 5, 2024"
 */
export function dateHeader(timestamp: number): string {
  const now = new Date();
  const d = new Date(timestamp);

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.floor((today.getTime() - target.getTime()) / DAY);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (d.getFullYear() === now.getFullYear()) {
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  }
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/**
 * Check if there's a significant time gap between messages (> 5 min).
 * Used to show timestamps between message groups.
 */
export function isSignificantGap(t1: number, t2: number): boolean {
  return Math.abs(t2 - t1) > 5 * MINUTE;
}

/**
 * Format a timestamp as a full time string (e.g., "2:30 PM").
 */
export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}
