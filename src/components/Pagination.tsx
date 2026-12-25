import { useState, type ChangeEvent } from 'react';
import styles from './Pagination.module.css';

interface Props {
  page: number;
  pageCount: number;
  rowCount: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pageCount, rowCount, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  function jump(event: ChangeEvent) {
    event.preventDefault();
    const target = Math.trunc(Number(draft));
    if (draft) onChange(Math.min(Math.max(target, 1), pageCount));
    setDraft(null);
  }

  return (
    <nav className={styles.pagination} aria-label="Table pages">
      <button type="button" disabled={page === 1} onClick={() => onChange(1)}>
        First
      </button>
      <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <form className={styles.jump} onSubmit={jump} noValidate>
        <label>
          Page{' '}
          <input
            type="number"
            min={1}
            max={pageCount}
            value={draft ?? page}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={jump}
          />
        </label>
        of {pageCount.toLocaleString('en')}
      </form>
      <button type="button" disabled={page === pageCount} onClick={() => onChange(page + 1)}>
        Next
      </button>
      <button type="button" disabled={page === pageCount} onClick={() => onChange(pageCount)}>
        Last
      </button>
      <span className={styles.count}>
        {rowCount.toLocaleString('en')} {rowCount === 1 ? 'row' : 'rows'}
      </span>
    </nav>
  );
}
