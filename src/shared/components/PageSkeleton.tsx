
interface PageSkeletonProps {
  label: string;
  /** Number of placeholder blocks. */
  count?: number;
  /** "grid" mimics a card grid, "stack" a list of rows. */
  layout?: "grid" | "stack";
}

export function PageSkeleton({ label, count = 3, layout = "stack" }: PageSkeletonProps) {
  return (
    <div className={`kt-skeleton-set kt-skeleton-set--${layout}`} role="status" aria-label={label}>
      {Array.from({ length: count }, (_, index) => (
        <div className="kt-skeleton" key={index} aria-hidden="true" />
      ))}
    </div>
  );
}
