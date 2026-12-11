// Bar for what is being uploaded. `fraction` goes from 0 to 1.
function UploadProgress({ label, fraction }) {
  const percent = Math.round(Math.min(1, Math.max(0, fraction)) * 100);

  return (
    <div
      className="admin-progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <p>
        <span>{label}</span>
        <span>{percent}%</span>
      </p>
      <div className="admin-progress__track">
        <div className="admin-progress__bar" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default UploadProgress;
