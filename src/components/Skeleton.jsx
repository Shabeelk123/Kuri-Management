/** Loading placeholder block. Size it with className (h-*, w-*). */
export default function Skeleton({ className = 'h-24 w-full' }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />
}

/** A stack of card-shaped skeletons for list screens. */
export function SkeletonList({ count = 3 }) {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-3">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-28 w-full" />
      ))}
    </div>
  )
}
