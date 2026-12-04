export default function ProgressBar({ percent, className = '' }) {
  const clamped = Math.min(100, Math.max(0, percent))
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={`h-2 w-full bg-surface-container-high rounded-full overflow-hidden ${className}`}
    >
      <div
        className="bg-gradient-to-r from-primary-container to-primary-fixed-dim h-full rounded-full transition-all duration-500"
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}
