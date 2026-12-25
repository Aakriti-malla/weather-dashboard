import { useEffect, useRef, type RefObject } from 'react';
import { LineChart } from 'echarts/charts';
import {
  DatasetComponent,
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from 'echarts/components';
import { connect, init, use, type EChartsType } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { chartOption, type ChartData, type ZoomRange } from '../utils/chartOption';
import styles from './MetricChart.module.css';

use([
  LineChart,
  DatasetComponent,
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer,
]);

// Charts in a connected group share zoom, pan and tooltips.
const CHART_GROUP = 'weather';
connect(CHART_GROUP);

interface Props extends ChartData {
  zoomRef: RefObject<ZoomRange>;
}

export function MetricChart({ metric, time, timestamps, values, resolution, zoomRef }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<EChartsType | null>(null);

  useEffect(() => {
    const container = containerRef.current!;
    const chart = init(container);
    chart.group = CHART_GROUP;
    chartRef.current = chart;

    // Remembered so that a chart shown again later opens at the same zoom as the others.
    chart.on('datazoom', (event) => {
      const zoom = event as ZoomRange & { batch?: ZoomRange[] };
      const { start, end } = zoom.batch?.[0] ?? zoom;
      zoomRef.current = { start, end };
    });

    const observer = new ResizeObserver(() => {
      if (chart.getWidth() !== container.clientWidth) chart.resize();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [zoomRef]);

  useEffect(() => {
    const data = { metric, time, timestamps, values, resolution };
    chartRef.current?.setOption(chartOption(data, zoomRef.current));
  }, [metric, time, timestamps, values, resolution, zoomRef]);

  return (
    <div
      ref={containerRef}
      className={styles.chart}
      role="img"
      aria-label={`${metric.label} chart, ${resolution}`}
    />
  );
}
