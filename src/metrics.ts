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
    colour: '#00a383',
    aggregation: 'mean',
  },
  {
    key: 'wind_speed_10m',
    label: 'Wind speed',
    unit: 'km/h',
    colour: '#a61e8c',
    aggregation: 'mean',
  },
  {
    key: 'precipitation',
    label: 'Precipitation',
    unit: 'mm',
    colour: '#257de0',
    aggregation: 'sum',
  },
];
