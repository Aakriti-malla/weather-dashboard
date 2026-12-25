import { METRICS } from './metrics';
import type { Location, WeatherData, WeatherQuery, WeatherResponse } from './types';

const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export const weatherCache = new Map<string, WeatherResponse>();
export const locationCache = new Map<string, Location[]>();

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

export function parseWeather(body: unknown): WeatherResponse {
  const response = body as { hourly?: WeatherData; utc_offset_seconds?: number } | null;
  const hourly = response?.hourly;
  const utcOffsetSeconds = response?.utc_offset_seconds;
  const isComplete =
    Array.isArray(hourly?.time) && METRICS.every(({ key }) => Array.isArray(hourly[key]));
  if (!hourly || !isComplete || utcOffsetSeconds === undefined) {
    throw new Error('Open-Meteo returned an unexpected response.');
  }
  return { hourly, utcOffsetSeconds };
}

export function locationSearchUrl(name: string): string {
  const params = new URLSearchParams({ name, count: '5', language: 'en', format: 'json' });
  return `${GEOCODING_URL}?${params}`;
}

interface GeocodingResult {
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export function parseLocations(body: unknown): Location[] {
  const results = (body as { results?: GeocodingResult[] } | null)?.results ?? [];
  return results.map(({ name, admin1, country, latitude, longitude }) => ({
    name: [name, admin1, country].filter(Boolean).join(', '),
    latitude,
    longitude,
  }));
}

export async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch {
    throw new Error('Could not reach Open-Meteo. Check your connection.');
  }

  if (response.ok) return response.json();

  if (response.status === 429) {
    throw new Error('Too many requests to Open-Meteo. Wait a minute and retry.');
  }
  // Open-Meteo explains bad requests in a "reason" field.
  const body = await response.json().catch(() => null);
  throw new Error(body?.reason ?? `Open-Meteo failed (HTTP ${response.status}).`);
}
