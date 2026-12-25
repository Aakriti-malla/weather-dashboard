import { useMemo, useState } from 'react';
import { METRICS } from '../metrics';
import type { MetricKey, Resolution, WeatherData } from '../types';
import { formatNumber, formatTime } from '../utils/format';
import { sortedRows, type SortDirection } from '../utils/sort';
import { Pagination } from './Pagination';
import styles from './DataTable.module.css';

const PAGE_SIZE = 50;

type ColumnKey = 'time' | MetricKey;

interface Props {
  data: WeatherData;
  resolution: Resolution;
  visibleMetrics: MetricKey[];
}

export function DataTable({ data, resolution, visibleMetrics }: Props) {
  const [sort, setSort] = useState<{ key: ColumnKey; direction: SortDirection }>({
    key: 'time',
    direction: 'ascending',
  });
  const [page, setPage] = useState(1);

  const metrics = METRICS.filter(({ key }) => visibleMetrics.includes(key));
  const columns: { key: ColumnKey; label: string }[] = [
    { key: 'time', label: 'Time' },
    ...metrics.map(({ key, label, unit }) => ({ key, label: `${label} (${unit})` })),
  ];

  const { key: sortKey, direction } = columns.some(({ key }) => key === sort.key)
    ? sort
    : { key: 'time' as const, direction: 'ascending' as const };

  const rows = useMemo(() => sortedRows(data[sortKey], direction), [data, sortKey, direction]);
  const pageCount = Math.ceil(rows.length / PAGE_SIZE);
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function sortBy(key: ColumnKey) {
    const isReversing = key === sortKey && direction === 'ascending';
    setSort({ key, direction: isReversing ? 'descending' : 'ascending' });
    setPage(1);
  }

  return (
    <div>
      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map(({ key, label }) => (
                <th key={key} scope="col" aria-sort={key === sortKey ? direction : undefined}>
                  <button type="button" onClick={() => sortBy(key)}>
                    {label}
                    <span aria-hidden="true">
                      {key === sortKey ? (direction === 'ascending' ? ' ▲' : ' ▼') : ''}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row) => (
              <tr key={row}>
                <td>{formatTime(data.time[row] ?? '', resolution)}</td>
                {metrics.map(({ key }) => {
                  const value = data[key][row];
                  return <td key={key}>{value == null ? '–' : formatNumber(value)}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pageCount={pageCount} rowCount={rows.length} onChange={setPage} />
    </div>
  );
}
