import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  extractHashtags,
  extractMentions,
  formatCount,
  formatDate,
  generateId,
  getInitials,
  highlightText,
  timeUntilExpiry,
} from './formatDate';

describe('formatDate utilities', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-05-06T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats relative dates', () => {
    expect(formatDate('2026-05-06T11:59:30Z')).toBe('Just now');
    expect(formatDate('2026-05-06T11:45:00Z')).toBe('15m ago');
    expect(formatDate('2026-05-06T09:00:00Z')).toBe('3h ago');
    expect(formatDate('2026-05-04T12:00:00Z')).toBe('2d ago');
  });

  it('formats older dates and compact counts', () => {
    expect(formatDate('2026-04-01T12:00:00Z')).toBe('Apr 1');
    expect(formatDate('2025-04-01T12:00:00Z')).toBe('Apr 1, 2025');
    expect(formatCount(999)).toBe('999');
    expect(formatCount(1500)).toBe('1.5K');
    expect(formatCount(1000000)).toBe('1M');
  });

  it('extracts initials, hashtags, mentions, and highlighted links', () => {
    expect(getInitials('Aviral Sharma')).toBe('AS');
    expect(getInitials('')).toBe('?');
    expect(extractHashtags('Hello #React #react #Vite')).toEqual(['#react', '#vite']);
    expect(extractHashtags('no tags')).toEqual([]);
    expect(extractMentions('@Aviral hi @aviral @Team')).toEqual(['@aviral', '@team']);
    expect(extractMentions('no mentions')).toEqual([]);
    expect(highlightText('Hi #React @Aviral')).toContain('/hashtag/React');
    expect(highlightText('Hi #React @Aviral')).toContain('/profile/Aviral');
    expect(highlightText('')).toBe('');
  });

  it('generates ids and formats story expiry', () => {
    expect(generateId()).toMatch(/^[a-z0-9]+$/);
    expect(timeUntilExpiry('2026-05-06T14:30:00Z')).toBe('2h 30m');
    expect(timeUntilExpiry('2026-05-06T12:20:00Z')).toBe('20m');
    expect(timeUntilExpiry('2026-05-06T11:59:00Z')).toBe('Expired');
  });
});
