import styles from './StatusMessage.module.css';

interface Props {
  kind: 'loading' | 'empty' | 'error';
  message: string;
  onRetry?: () => void;
}

export function StatusMessage({ kind, message, onRetry }: Props) {
  return (
    <div className={styles.status} role={kind === 'error' ? 'alert' : 'status'}>
      {kind === 'loading' && <span className={styles.spinner} />}
      <span className={kind === 'error' ? styles.error : undefined}>{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
