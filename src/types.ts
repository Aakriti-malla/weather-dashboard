export type MetricKey =
  | 'temperature_2m'
  | 'relative_humidity_2m'
  | 'wind_speed_10m'
  | 'precipitation';

export interface Metric {
  key: MetricKey;
  label: string;
  unit: string;
  colour: string;
  aggregation: 'mean' | 'sum';
}

export interface Location {
  name: string;
  latitude: number;
  longitude: number;
}

export interface WeatherQuery {
  location: Location;
  startDate: string; // YYYY-MM-DD
  endDate: string;
}

// Parallel arrays, as the API returns them: index i is the same hour in each one.
// Times are local to the location and carry no offset, e.g. "2025-01-01T00:00".
export type HourlyData = { time: string[] } & Record<MetricKey, (number | null)[]>;
