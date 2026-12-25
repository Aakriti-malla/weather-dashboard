import { lazy, Suspense, useMemo } from 'react';
import type { MetricKey, Resolution, WeatherData } from '../types';
import { aggregate } from '../utils/aggregate';
import { formatUtcOffset } from '../utils/format';
import { DataTable } from './DataTable';
import { ErrorBoundary } from './ErrorBoundary';
import { StatusMessage } from './StatusMessage';
import { SummaryCards } from './SummaryCards';
import styles from './WeatherResults.module.css';

// ECharts is the largest dependency, so it is only downloaded once there is data to draw.
const WeatherCharts = lazy(() => import('./WeatherCharts'));

interface Props {
  hourly: WeatherData;
  utcOffsetSeconds: number;
  resolution: Resolution;
  visibleMetrics: MetricKey[];
}

export function WeatherResults({
  hourly,
  utcOffsetSeconds,
  resolution,
  visibleMetrics,
}: Props) {
  // Showing or hiding a metric re-renders this component but must not aggregate again.
  const data = useMemo(() => aggregate(hourly, resolution), [hourly, resolution]);

  if (visibleMetrics.length === 0) {
    return <StatusMessage kind="empty" message="Select at least one metric to see its data." />;
  }

  return (
    <div className={styles.results}>
      <h2>Summary</h2>
      <p className={styles.note}>
        From hourly readings. All times are in {formatUtcOffset(utcOffsetSeconds)} for the whole
        range, without clock changes.
      </p>
      <SummaryCards hourly={hourly} visibleMetrics={visibleMetrics} />

      <h2>Charts</h2>
      <ErrorBoundary message="The charts could not be loaded.">
        <Suspense fallback={<StatusMessage kind="loading" message="Loading charts…" />}>
          <WeatherCharts data={data} resolution={resolution} visibleMetrics={visibleMetrics} />
        </Suspense>
      </ErrorBoundary>

      <h2>Data</h2>
      <DataTable
        key={resolution}
        data={data}
        resolution={resolution}
        visibleMetrics={visibleMetrics}
      />
    </div>
  );
}
