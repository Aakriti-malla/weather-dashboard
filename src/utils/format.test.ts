import { expect, it } from 'vitest';
import { formatNumber, formatUtcOffset } from './format';

it('formats UTC offsets, including part hours and negatives', () => {
  expect(formatUtcOffset(0)).toBe('UTC+00:00');
  expect(formatUtcOffset(19800)).toBe('UTC+05:30');
  expect(formatUtcOffset(-12600)).toBe('UTC-03:30');
});

it('never shows negative zero', () => {
  expect(formatNumber(-0.04)).toBe('0.0');
  expect(formatNumber(-0.06)).toBe('-0.1');
});
