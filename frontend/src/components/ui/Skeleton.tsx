/** Shape-matched loading placeholder with directional shimmer sweep. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`skeleton-shimmer rounded-control bg-surface-sunken ${className}`}
      aria-hidden="true"
    />
  );
}
