import { parseWeather, weatherCache, weatherUrl } from './api';
import { useFetch } from './hooks/useFetch';
import type { WeatherQuery } from './types';

const DEFAULT_QUERY: WeatherQuery = {
  location: { name: 'New Delhi', latitude: 28.61, longitude: 77.2 },
  startDate: '2025-01-01',
  endDate: '2025-12-31',
};

export default function App() {
  const { state, retry } = useFetch(weatherUrl(DEFAULT_QUERY), parseWeather, weatherCache);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      {state.status === 'loading' && <p>Loading…</p>}
      {state.status === 'error' && (
        <p>
          {state.message} <button onClick={retry}>Retry</button>
        </p>
      )}
      {state.status === 'success' && (
        <p>
          {DEFAULT_QUERY.location.name}: {state.data.time.length} hours loaded
        </p>
      )}
    </main>
  );
}
