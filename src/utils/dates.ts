const EARLIEST_DATE = '1940-01-01';
const MAX_RANGE_YEARS = 10;
const ARCHIVE_LAG_DAYS = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

export function latestAvailableDate(now = Date.now()): string {
  return new Date(now - ARCHIVE_LAG_DAYS * DAY_MS).toISOString().slice(0, 10);
}

// Dates are YYYY-MM-DD strings, which sort in date order, so they compare as plain text.
export function validateDateRange(
  startDate: string,
  endDate: string,
  latestDate: string,
): string | null {
  if (!startDate || !endDate) return 'Enter a start date and an end date.';
  if (startDate > endDate) return 'The start date must not be after the end date.';
  if (startDate < EARLIEST_DATE) return `Data starts on ${EARLIEST_DATE}.`;
  if (endDate > latestDate) return `Data is available up to ${latestDate}.`;

  const limit = `${Number(startDate.slice(0, 4)) + MAX_RANGE_YEARS}${startDate.slice(4)}`;
  if (endDate >= limit) return `Choose a range of ${MAX_RANGE_YEARS} years or less.`;
  return null;
}
