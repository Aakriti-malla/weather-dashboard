import { METRICS } from './metrics';
import type { HourlyData, WeatherQuery } from './types';

const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';

export const weatherCache = new Map<string, HourlyData>();

// The URL depends only on location and date range, so it also serves as the cache key.
export function weatherUrl({ location, startDate, endDate }: WeatherQuery): string {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    start_date: startDate,
    end_date: endDate,
    hourly: METRICS.map((metric) => metric.key).join(','),
    timezone: 'auto',
  });
  return `${ARCHIVE_URL}?${params}`;
}

export function parseWeather(body: unknown): HourlyData {
  const hourly = (body as { hourly?: HourlyData } | null)?.hourly;
  const isComplete =
    Array.isArray(hourly?.time) && METRICS.every(({ key }) => Array.isArray(hourly[key]));
  if (!hourly || !isComplete) {
    throw new Error('The weather service returned an unexpected response.');
  }
  return hourly;
}

export async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch {
    throw new Error('Could not reach the weather service. Check your connection.');
  }

  if (response.ok) return response.json();

  if (response.status === 429) {
    throw new Error('Too many requests to the weather service. Wait a minute and retry.');
  }
  // Open-Meteo explains bad requests in a "reason" field.
  const body = await response.json().catch(() => null);
  throw new Error(body?.reason ?? `The weather service failed (HTTP ${response.status}).`);
}
