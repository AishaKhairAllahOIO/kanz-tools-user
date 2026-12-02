interface RetryStateProps {
  message: string;
  onRetry: () => void;
}

export function RetryState({ message, onRetry }: RetryStateProps) {
  return (
    <div className="feature-error-row" role="alert">
      <p>{message}</p>
      <button className="feature-button-secondary" type="button" onClick={onRetry}>
        حاول مرة أخرى
      </button>
    </div>
  );
}
