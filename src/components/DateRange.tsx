import styles from './DateRange.module.css';

interface Props {
  startDate: string;
  endDate: string;
  latestDate: string;
  error: string | null;
  onChange: (dates: { startDate: string; endDate: string }) => void;
}

export function DateRange({ startDate, endDate, latestDate, error, onChange }: Props) {
  return (
    <div>
      <div className={styles.fields}>
        <label className={styles.field}>
          Start date
          <input
            type="date"
            value={startDate}
            max={latestDate}
            aria-invalid={error !== null}
            aria-describedby="date-error"
            onChange={(event) => onChange({ startDate: event.target.value, endDate })}
          />
        </label>
        <label className={styles.field}>
          End date
          <input
            type="date"
            value={endDate}
            max={latestDate}
            aria-invalid={error !== null}
            aria-describedby="date-error"
            onChange={(event) => onChange({ startDate, endDate: event.target.value })}
          />
        </label>
      </div>
      <p id="date-error" className={styles.error} role="alert">
        {error}
      </p>
    </div>
  );
}
