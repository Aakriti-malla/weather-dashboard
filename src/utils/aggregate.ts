import { METRICS } from '../metrics';
import type { Metric, Resolution, WeatherData } from '../types';

const DAY_MS = 24 * 60 * 60 * 1000;

export function hasReadings(values: (number | null)[]): boolean {
  return values.some((value) => value !== null);
}

function mondayOf(date: string): string {
  const timestamp = Date.parse(date); // a date with no time is read as UTC
  const daysSinceMonday = (new Date(timestamp).getUTCDay() + 6) % 7;
  return new Date(timestamp - daysSinceMonday * DAY_MS).toISOString().slice(0, 10);
}

// Finds each day or week in the hourly times, and the index of its first hour.
function findBuckets(hours: string[], resolution: 'daily' | 'weekly') {
  const time: string[] = [];
  const starts: number[] = [];
  let currentDate = '';

  hours.forEach((hour, index) => {
    if (currentDate && hour.startsWith(currentDate)) return;
    currentDate = hour.slice(0, 10);
    const bucket = resolution === 'daily' ? currentDate : mondayOf(currentDate);
    if (bucket !== time.at(-1)) {
      time.push(bucket);
      starts.push(index);
    }
  });
  return { time, starts };
}

function aggregateValues(
  values: (number | null)[],
  starts: number[],
  aggregation: Metric['aggregation'],
): (number | null)[] {
  return starts.map((start, bucket) => {
    const end = starts[bucket + 1] ?? values.length;
    let sum = 0;
    let count = 0;
    for (let i = start; i < end; i++) {
      const value = values[i];
      if (value == null) continue;
      sum += value;
      count++;
    }
    if (count === 0) return null;
    return aggregation === 'sum' ? sum : sum / count;
  });
}

export function aggregate(data: WeatherData, resolution: Resolution): WeatherData {
  if (resolution === 'hourly') return data;

  const { time, starts } = findBuckets(data.time, resolution);
  const result = { time } as WeatherData;
  for (const { key, aggregation } of METRICS) {
    result[key] = aggregateValues(data[key], starts, aggregation);
  }
  return result;
}
