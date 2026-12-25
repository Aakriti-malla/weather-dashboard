import type { Metric } from './types';

export const METRICS: Metric[] = [
  {
    key: 'temperature_2m',
    label: 'Temperature',
    unit: '°C',
    colour: '#d9480f',
    aggregation: 'mean',
  },
  {
    key: 'relative_humidity_2m',
    label: 'Relative humidity',
    unit: '%',
    colour: '#0b7285',
    aggregation: 'mean',
  },
  {
    key: 'wind_speed_10m',
    label: 'Wind speed',
    unit: 'km/h',
    colour: '#6741d9',
    aggregation: 'mean',
  },
  {
    key: 'precipitation',
    label: 'Precipitation',
    unit: 'mm',
    colour: '#1971c2',
    aggregation: 'sum',
  },
];
