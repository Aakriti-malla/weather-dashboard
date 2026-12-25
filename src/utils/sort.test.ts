import { expect, it } from 'vitest';
import { sortedRows } from './sort';

it('sorts both ways by number, with missing values last', () => {
  const values = [10, null, -2, 9];
  expect(sortedRows(values, 'ascending')).toEqual([2, 3, 0, 1]);
  expect(sortedRows(values, 'descending')).toEqual([0, 3, 2, 1]);
});

it('keeps equal values in time order', () => {
  expect(sortedRows([5, 1, 5, 1], 'descending')).toEqual([0, 2, 1, 3]);
});

it('sorts times', () => {
  expect(sortedRows(['2025-01-01', '2025-01-02'], 'descending')).toEqual([1, 0]);
});
