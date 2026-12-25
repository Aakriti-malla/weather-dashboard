import type { LineSeriesOption } from 'echarts/charts';
import type {
  DatasetComponentOption,
  DataZoomComponentOption,
  GridComponentOption,
  LegendComponentOption,
  TooltipComponentOption,
} from 'echarts/components';
import type { ComposeOption } from 'echarts/core';
import type { Metric, Resolution } from '../types';
import { formatTime, formatValue } from './format';

type ChartOption = ComposeOption<
  | LineSeriesOption
  | DatasetComponentOption
  | DataZoomComponentOption
  | GridComponentOption
  | LegendComponentOption
  | TooltipComponentOption
>;

export interface ZoomRange {
  start: number; // percent of the full time range
  end: number;
}

export interface ChartData {
  metric: Metric;
  time: string[];
  timestamps: number[];
  values: (number | null)[];
  resolution: Resolution;
}

const TEXT_COLOUR = '#5f6b7a';
const GRID_COLOUR = '#e6e9ed';
const MIN_VISIBLE_POINTS = 10;
const MAX_POINTS_WITH_DOTS = 60;

export function chartOption(data: ChartData, zoom: ZoomRange): ChartOption {
  const { metric, time, timestamps, values, resolution } = data;
  const minSpan = Math.min(100, (MIN_VISIBLE_POINTS / time.length) * 100);

  return {
    animation: false,
    useUTC: true,
    textStyle: { color: TEXT_COLOUR },
    grid: { left: 48, right: 24, top: 40, bottom: 72 },
    // The metric toggles control visibility, so clicking the legend does nothing.
    legend: { left: 0, top: 4, selectedMode: false, textStyle: { color: TEXT_COLOUR } },
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const index = (Array.isArray(params) ? params[0] : params)?.dataIndex ?? 0;
        const value = formatValue(values[index], metric.unit);
        return `${formatTime(time[index] ?? '', resolution)}<br/>${metric.label}: <b>${value}</b>`;
      },
    },
    xAxis: { type: 'time', axisLabel: { hideOverlap: true } },
    yAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: GRID_COLOUR } } },
    dataZoom: [
      {
        type: 'inside',
        zoomOnMouseWheel: 'ctrl',
        preventDefaultMouseMove: false,
        minSpan,
        ...zoom,
      },
      { type: 'slider', height: 24, bottom: 12, showDataShadow: false, minSpan, ...zoom },
    ],
    dataset: {
      dimensions: [
        { name: 'time', type: 'time' },
        { name: 'value', type: 'number' },
      ],
      source: { time: timestamps, value: values },
    },
    series: {
      type: 'line',
      name: `${metric.label} (${metric.unit})`,
      encode: { x: 'time', y: 'value' },
      sampling: 'lttb',
      connectNulls: false,
      // A single reading has no line to draw, so short series also get dots.
      showSymbol: time.length <= MAX_POINTS_WITH_DOTS,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 1.5 },
      itemStyle: { color: metric.colour },
    },
  };
}
