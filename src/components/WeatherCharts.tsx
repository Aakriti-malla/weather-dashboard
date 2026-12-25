import { useMemo, useRef } from 'react';
import { METRICS } from '../metrics';
import type { MetricKey, Resolution, WeatherData } from '../types';
import { hasReadings } from '../utils/aggregate';
import type { ZoomRange } from '../utils/chartOption';
import { MetricChart } from './MetricChart';
import { StatusMessage } from './StatusMessage';
import styles from './WeatherCharts.module.css';

interface Props {
  data: WeatherData;
  resolution: Resolution;
  visibleMetrics: MetricKey[];
}

// The API's local times are treated as UTC here and drawn with useUTC,
// so the browser's own timezone is never applied.
function toTimestamp(time: string): number {
  return Date.parse(time.includes('T') ? `${time}Z` : time);
}

export default function WeatherCharts({ data, resolution, visibleMetrics }: Props) {
  const zoomRef = useRef<ZoomRange>({ start: 0, end: 100 });
  // Showing or hiding a metric must not parse every time again or redraw the other charts.
  const timestamps = useMemo(() => data.time.map(toTimestamp), [data.time]);

  if (visibleMetrics.length === 0) {
    return <StatusMessage kind="empty" message="Select at least one metric to see a chart." />;
  }

  return (
    <div>
      <p className={styles.hint}>
        Drag a chart to pan. Hold Ctrl and scroll, or use the slider, to zoom. All charts move
        together.
      </p>
      {METRICS.filter(({ key }) => visibleMetrics.includes(key)).map((metric) =>
        hasReadings(data[metric.key]) ? (
          <MetricChart
            key={metric.key}
            metric={metric}
            time={data.time}
            timestamps={timestamps}
            values={data[metric.key]}
            resolution={resolution}
            zoomRef={zoomRef}
          />
        ) : (
          <StatusMessage
            key={metric.key}
            kind="empty"
            message={`No ${metric.label.toLowerCase()} readings for this location and date range.`}
          />
        ),
      )}
    </div>
  );
}
