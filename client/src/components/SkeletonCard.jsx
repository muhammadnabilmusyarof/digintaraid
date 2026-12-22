/**
 * SkeletonCard — Placeholder shimmer rasio 3:4
 */
function SkeletonCard() {
  return <div className="absolute inset-0 w-full h-full skeleton" />
}

export function SkeletonProductCard() {
  return (
    <div className="bg-white border border-line rounded-2xl overflow-hidden">
      <div className="aspect-[3/4] skeleton" />
      <div className="p-3.5 space-y-2">
        <div className="skeleton h-3.5 rounded w-4/5" />
        <div className="skeleton h-3 rounded w-1/2" />
        <div className="skeleton h-8 rounded-lg w-full mt-2" />
      </div>
    </div>
  )
}

export default SkeletonCard
