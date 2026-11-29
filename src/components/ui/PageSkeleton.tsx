
type PageSkeletonProps = {
  cards?: number;
  rows?: number;
};

export default function PageSkeleton({
  cards = 3,
  rows = 5,
}: PageSkeletonProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="h-24 animate-pulse rounded-2xl bg-[#E8F5E9]" />

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cards }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl bg-[#E8F5E9]"
          />
        ))}
      </div>

      {/* Table */}
      <div className="space-y-4 rounded-2xl border border-[#E2E8E0] bg-white p-6">
        <div className="h-10 w-full animate-pulse rounded-xl bg-[#E8F5E9]" />

        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="h-14 animate-pulse rounded-xl bg-[#E8F5E9]"
          />
        ))}
      </div>
    </div>
  );
}
