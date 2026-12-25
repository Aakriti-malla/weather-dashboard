import { METRICS } from '../metrics';
import type { MetricKey, Resolution } from '../types';
import styles from './ChartControls.module.css';

const RESOLUTIONS: { value: Resolution; label: string }[] = [
  { value: 'hourly', label: 'Hourly' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
];

interface Props {
  resolution: Resolution;
  visibleMetrics: MetricKey[];
  onResolutionChange: (resolution: Resolution) => void;
  onMetricsChange: (metrics: MetricKey[]) => void;
}

export function ChartControls({
  resolution,
  visibleMetrics,
  onResolutionChange,
  onMetricsChange,
}: Props) {
  function toggleMetric(key: MetricKey) {
    const isVisible = visibleMetrics.includes(key);
    onMetricsChange(
      isVisible ? visibleMetrics.filter((visible) => visible !== key) : [...visibleMetrics, key],
    );
  }

  return (
    <div className={styles.controls}>
      <fieldset className={styles.group}>
        <legend>Resolution</legend>
        {RESOLUTIONS.map(({ value, label }) => (
          <label key={value} className={styles.choice}>
            <input
              type="radio"
              name="resolution"
              checked={resolution === value}
              onChange={() => onResolutionChange(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <fieldset className={styles.group}>
        <legend>Metrics</legend>
        {METRICS.map(({ key, label, colour }) => (
          <label key={key} className={styles.choice}>
            <input
              type="checkbox"
              checked={visibleMetrics.includes(key)}
              style={{ accentColor: colour }}
              onChange={() => toggleMetric(key)}
            />
            {label}
          </label>
        ))}
      </fieldset>
    </div>
  );
}
