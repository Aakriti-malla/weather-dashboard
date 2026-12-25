import { expect, it } from 'vitest';
import { summarise } from './summary';

const TIME = ['2025-01-01T00:00', '2025-01-01T01:00', '2025-01-01T02:00', '2025-01-01T03:00'];

it('ignores nulls, keeps zeros and uses the last real reading as latest', () => {
  expect(summarise(TIME, [-4, 0, 10, null])).toEqual({
    min: -4,
    max: 10,
    average: 2,
    latest: 10,
    latestTime: '2025-01-01T02:00',
  });
});

it('returns null when there are no readings', () => {
  expect(summarise(TIME, [null, null, null, null])).toBeNull();
});
