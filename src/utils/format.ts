import type { Resolution } from '../types';

// Works on the API's text directly, so the browser's timezone cannot change it.
export function formatTime(time: string, resolution: Resolution): string {
  return resolution === 'weekly' ? `Week of ${time}` : time.replace('T', ' ');
}

export function formatValue(value: number | null | undefined, unit: string): string {
  return value == null ? 'No data' : `${value.toFixed(1)} ${unit}`;
}
