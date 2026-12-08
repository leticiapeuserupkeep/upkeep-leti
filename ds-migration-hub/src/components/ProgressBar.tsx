/** Thin progress bar with its percentage. */
export function ProgressBar({ value }: { value: number }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <span className="progress" role="img" aria-label={`${Math.round(v * 100)}% migrated`}>
      <span className="progress__track"><span className="progress__fill" style={{ width: `${v * 100}%` }} /></span>
      <span className="progress__pct tnum">{Math.round(v * 100)}%</span>
    </span>
  );
}
