function LoadError({ error, onRetry }) {
  return (
    <>
      <p className="admin-error" role="alert">
        {error.message}
      </p>
      <button
        className="admin-btn admin-btn--primary"
        type="button"
        onClick={() => onRetry().catch(() => {})}
      >
        Reintentar
      </button>
    </>
  );
}

export default LoadError;
