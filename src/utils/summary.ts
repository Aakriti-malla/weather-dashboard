export interface Summary {
  min: number;
  max: number;
  average: number;
  latest: number;
  latestTime: string;
}

// One loop, because Math.min(...values) fails on very large arrays.
export function summarise(time: string[], values: (number | null)[]): Summary | null {
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  let count = 0;
  let latestIndex = -1;

  values.forEach((value, index) => {
    if (value === null) return;
    if (value < min) min = value;
    if (value > max) max = value;
    sum += value;
    count++;
    latestIndex = index;
  });

  if (count === 0) return null;
  return {
    min,
    max,
    average: sum / count,
    latest: values[latestIndex]!,
    latestTime: time[latestIndex]!,
  };
}
