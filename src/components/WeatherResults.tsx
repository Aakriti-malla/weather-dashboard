import { lazy, Suspense, useMemo } from 'react';
import type { MetricKey, Resolution, WeatherData } from '../types';
import { aggregate } from '../utils/aggregate';
import { ErrorBoundary } from './ErrorBoundary';
import { StatusMessage } from './StatusMessage';

// ECharts is the largest dependency, so it is only downloaded once there is data to draw.
const WeatherCharts = lazy(() => import('./WeatherCharts'));

interface Props {
  data: WeatherData;
  resolution: Resolution;
  visibleMetrics: MetricKey[];
}

export function WeatherResults({ data, resolution, visibleMetrics }: Props) {
  // Showing or hiding a metric re-renders this component but must not aggregate again.
  const aggregated = useMemo(() => aggregate(data, resolution), [data, resolution]);

  return (
    <ErrorBoundary message="The charts could not be loaded.">
      <Suspense fallback={<StatusMessage kind="loading" message="Loading charts…" />}>
        <WeatherCharts data={aggregated} resolution={resolution} visibleMetrics={visibleMetrics} />
      </Suspense>
    </ErrorBoundary>
  );
}
