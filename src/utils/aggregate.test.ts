import { describe, expect, it } from 'vitest';
import type { WeatherData } from '../types';
import { aggregate, hasReadings } from './aggregate';

function weather(time: string[], values: (number | null)[]): WeatherData {
  return {
    time,
    temperature_2m: values,
    relative_humidity_2m: values,
    wind_speed_10m: values,
    precipitation: values,
  };
}

describe('aggregate', () => {
  it('returns the same data for hourly', () => {
    const data = weather(['2025-01-01T00:00'], [1]);
    expect(aggregate(data, 'hourly')).toBe(data);
  });

  it('sums precipitation and averages the other metrics', () => {
    const data = weather(['2025-01-01T00:00', '2025-01-01T01:00', '2025-01-02T00:00'], [2, 4, 9]);
    const daily = aggregate(data, 'daily');
    expect(daily.time).toEqual(['2025-01-01', '2025-01-02']);
    expect(daily.precipitation).toEqual([6, 9]);
    expect(daily.temperature_2m).toEqual([3, 9]);
    expect(daily.relative_humidity_2m).toEqual([3, 9]);
    expect(daily.wind_speed_10m).toEqual([3, 9]);
  });

  it('ignores nulls but keeps zeros', () => {
    const data = weather(['2025-01-01T00:00', '2025-01-01T01:00', '2025-01-01T02:00'], [null, 0, 6]);
    const daily = aggregate(data, 'daily');
    expect(daily.temperature_2m).toEqual([3]);
    expect(daily.precipitation).toEqual([6]);
  });

  it('keeps a bucket of only nulls as null, not zero', () => {
    const data = weather(['2025-01-01T00:00', '2025-01-02T00:00'], [null, 5]);
    const daily = aggregate(data, 'daily');
    expect(daily.precipitation).toEqual([null, 5]);
    expect(daily.temperature_2m).toEqual([null, 5]);
  });

  it('starts weeks on Monday, across a year boundary', () => {
    // 29 Dec 2024 is a Sunday, 30 Dec 2024 and 6 Jan 2025 are Mondays.
    const days = ['2024-12-29', '2024-12-30', '2025-01-05', '2025-01-06'];
    const weekly = aggregate(weather(days.map((day) => `${day}T00:00`), [1, 2, 3, 4]), 'weekly');
    expect(weekly.time).toEqual(['2024-12-23', '2024-12-30', '2025-01-06']);
    expect(weekly.precipitation).toEqual([1, 5, 4]);
  });
});

describe('hasReadings', () => {
  it('counts zero as a reading and null as missing', () => {
    expect(hasReadings([null, 0])).toBe(true);
    expect(hasReadings([null, null])).toBe(false);
    expect(hasReadings([])).toBe(false);
  });
});
