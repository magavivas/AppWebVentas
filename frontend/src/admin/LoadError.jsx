function LoadError({ error, onRetry }) {
  return (
    <>
      <p className="admin-error" role="alert">
        {error.message}
      </p>
      <button
        className="button"
        type="button"
        onClick={() => onRetry().catch(() => {})}
      >
        Reintentar
      </button>
    </>
  );
}

export default LoadError;
