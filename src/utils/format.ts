import type { Resolution } from '../types';

// signDisplay "negative" avoids showing "-0.0".
const oneDecimal = new Intl.NumberFormat('en', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'negative',
});

export function formatNumber(value: number): string {
  return oneDecimal.format(value);
}

export function formatValue(value: number | null | undefined, unit: string): string {
  return value == null ? 'No data' : `${formatNumber(value)} ${unit}`;
}

// Works on the API's text directly, so the browser's timezone cannot change it.
export function formatTime(time: string, resolution: Resolution): string {
  return resolution === 'weekly' ? `Week of ${time}` : time.replace('T', ' ');
}

export function formatUtcOffset(seconds: number): string {
  const minutes = Math.abs(seconds) / 60;
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');
  return `UTC${seconds < 0 ? '-' : '+'}${hh}:${mm}`;
}
