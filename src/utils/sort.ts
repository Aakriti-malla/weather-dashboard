export type SortDirection = 'ascending' | 'descending';

// Returns row numbers in sorted order, so the data arrays are never copied or moved.
export function sortedRows(
  values: (string | number | null)[],
  direction: SortDirection,
): number[] {
  const sign = direction === 'ascending' ? 1 : -1;
  return [...values.keys()].sort((rowA, rowB) => {
    const a = values[rowA] ?? null;
    const b = values[rowB] ?? null;
    if (a === b) return 0;
    // Missing values go last in both directions.
    if (a === null) return 1;
    if (b === null) return -1;
    return a < b ? -sign : sign;
  });
}
