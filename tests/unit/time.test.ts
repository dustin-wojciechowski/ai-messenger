import { describe, it, expect } from 'vitest';
import { relativeTime, uid } from '../../src/utils/time';

describe('relativeTime', () => {
  it('returns "now" for timestamps less than 1 minute ago', () => {
    expect(relativeTime(Date.now())).toBe('now');
    expect(relativeTime(Date.now() - 30_000)).toBe('now');
  });

  it('returns minutes for timestamps less than 1 hour ago', () => {
    const fiveMinAgo = Date.now() - 5 * 60_000;
    expect(relativeTime(fiveMinAgo)).toBe('5m');
  });

  it('returns hours for timestamps less than 1 day ago', () => {
    const threeHoursAgo = Date.now() - 3 * 3_600_000;
    expect(relativeTime(threeHoursAgo)).toBe('3h');
  });

  it('returns weekday for timestamps less than 1 week ago', () => {
    const twoDaysAgo = Date.now() - 2 * 86_400_000;
    const result = relativeTime(twoDaysAgo);
    // Should be a short weekday name
    expect(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']).toContain(result);
  });

  it('returns "Mon DD" format for timestamps older than 1 week', () => {
    const twoWeeksAgo = Date.now() - 14 * 86_400_000;
    const result = relativeTime(twoWeeksAgo);
    // Should match "Jan 5" format
    expect(result).toMatch(/^[A-Z][a-z]{2} \d{1,2}$/);
  });
});

describe('uid', () => {
  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => uid()));
    expect(ids.size).toBe(100);
  });

  it('generates string IDs', () => {
    expect(typeof uid()).toBe('string');
    expect(uid().length).toBeGreaterThan(5);
  });
});
