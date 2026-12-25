import { useMemo } from 'react';
import { METRICS } from '../metrics';
import type { Metric, MetricKey, WeatherData } from '../types';
import { formatTime, formatValue } from '../utils/format';
import { summarise, type Summary } from '../utils/summary';
import styles from './SummaryCards.module.css';

interface Props {
  hourly: WeatherData;
  visibleMetrics: MetricKey[];
}

export function SummaryCards({ hourly, visibleMetrics }: Props) {
  const summaries = useMemo(
    () => METRICS.map((metric) => ({ metric, summary: summarise(hourly.time, hourly[metric.key]) })),
    [hourly],
  );

  return (
    <div className={styles.cards}>
      {summaries
        .filter(({ metric }) => visibleMetrics.includes(metric.key))
        .map(({ metric, summary }) => (
          <SummaryCard key={metric.key} metric={metric} summary={summary} />
        ))}
    </div>
  );
}

function SummaryCard({ metric, summary }: { metric: Metric; summary: Summary | null }) {
  return (
    <article className={styles.card} style={{ borderTopColor: metric.colour }}>
      <h3>{metric.label}</h3>
      {summary ? (
        <dl>
          <div className={styles.latest}>
            <dt>Latest, {formatTime(summary.latestTime, 'hourly')}</dt>
            <dd>{formatValue(summary.latest, metric.unit)}</dd>
          </div>
          <div>
            <dt>Min</dt>
            <dd>{formatValue(summary.min, metric.unit)}</dd>
          </div>
          <div>
            <dt>{metric.aggregation === 'sum' ? 'Average per hour' : 'Average'}</dt>
            <dd>{formatValue(summary.average, metric.unit)}</dd>
          </div>
          <div>
            <dt>Max</dt>
            <dd>{formatValue(summary.max, metric.unit)}</dd>
          </div>
        </dl>
      ) : (
        <p>No data</p>
      )}
    </article>
  );
}
