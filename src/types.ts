export type MetricKey =
  | 'temperature_2m'
  | 'relative_humidity_2m'
  | 'wind_speed_10m'
  | 'precipitation';

export type Resolution = 'hourly' | 'daily' | 'weekly';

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

// Parallel arrays, as the API returns them: index i is the same hour, day or week in each one.
// Times carry no offset: "2025-01-01T00:00" for hours, "2025-01-01" for days and weeks.
export type WeatherData = { time: string[] } & Record<MetricKey, (number | null)[]>;

export interface WeatherResponse {
  hourly: WeatherData;
  utcOffsetSeconds: number;
}
