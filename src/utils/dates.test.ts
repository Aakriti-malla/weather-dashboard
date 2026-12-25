import { describe, expect, it } from 'vitest';
import { latestAvailableDate, validateDateRange } from './dates';

const LATEST = '2026-12-20';

describe('latestAvailableDate', () => {
  it('is five days ago, across a year boundary', () => {
    expect(latestAvailableDate(Date.UTC(2026, 0, 3, 12))).toBe('2025-12-29');
  });
});

describe('validateDateRange', () => {
  it.each([
    ['a normal range', '2020-01-01', '2025-12-31'],
    ['a single day', '2025-06-01', '2025-06-01'],
    ['the first and last day of a ten-year range', '2016-01-01', '2025-12-31'],
    ['a range ending on the latest day', '2026-12-01', LATEST],
    ['a range starting on the earliest day', '1940-01-01', '1940-01-31'],
  ])('accepts %s', (_, start, end) => {
    expect(validateDateRange(start, end, LATEST)).toBeNull();
  });

  it.each([
    ['a missing start', '', '2025-01-01', 'Enter'],
    ['a missing end', '2025-01-01', '', 'Enter'],
    ['start after end', '2025-02-01', '2025-01-31', 'must not be after'],
    ['a start before 1940', '1939-12-31', '1940-01-31', 'Data starts'],
    ['a half-typed year', '0002-01-01', '2025-01-01', 'Data starts'],
    ['an end after the latest day', '2026-12-01', '2026-12-21', 'available up to'],
    ['one day more than ten years', '2015-12-31', '2025-12-31', '10 years or less'],
  ])('rejects %s', (_, start, end, message) => {
    expect(validateDateRange(start, end, LATEST)).toContain(message);
  });
});
