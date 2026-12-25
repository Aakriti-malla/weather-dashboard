import { useState } from 'react';
import { parseWeather, weatherCache, weatherUrl } from './api';
import { DateRange } from './components/DateRange';
import { LocationSearch } from './components/LocationSearch';
import { StatusMessage } from './components/StatusMessage';
import { useFetch } from './hooks/useFetch';
import { METRICS } from './metrics';
import type { HourlyData, WeatherQuery } from './types';
import { latestAvailableDate, validateDateRange } from './utils/dates';
import styles from './App.module.css';

const DEFAULT_QUERY: WeatherQuery = {
  location: { name: 'New Delhi, Delhi, India', latitude: 28.61, longitude: 77.2 },
  startDate: '2025-01-01',
  endDate: '2025-12-31',
};

function hasReadings(data: HourlyData): boolean {
  return METRICS.some(({ key }) => data[key].some((value) => value !== null));
}

export default function App() {
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const latestDate = latestAvailableDate();
  const dateError = validateDateRange(query.startDate, query.endDate, latestDate);
  const { state, retry } = useFetch(
    dateError ? null : weatherUrl(query),
    parseWeather,
    weatherCache,
  );

  return (
    <main className={styles.page}>
      <h1>Weather Dashboard</h1>

      <section className={styles.filters} aria-label="Filters">
        <LocationSearch
          location={query.location}
          onSelect={(location) => setQuery({ ...query, location })}
        />
        <DateRange
          startDate={query.startDate}
          endDate={query.endDate}
          latestDate={latestDate}
          error={dateError}
          onChange={(dates) => setQuery({ ...query, ...dates })}
        />
      </section>

      <section className={styles.content} aria-label="Weather data">
        {state.status === 'idle' && (
          <StatusMessage kind="empty" message="Correct the date range to see weather data." />
        )}
        {state.status === 'loading' && (
          <StatusMessage kind="loading" message="Loading weather data…" />
        )}
        {state.status === 'error' && (
          <StatusMessage kind="error" message={state.message} onRetry={retry} />
        )}
        {state.status === 'success' &&
          (hasReadings(state.data) ? (
            <p>{state.data.time.length.toLocaleString()} hours loaded</p>
          ) : (
            <StatusMessage kind="empty" message="No readings for this location and date range." />
          ))}
      </section>
    </main>
  );
}
