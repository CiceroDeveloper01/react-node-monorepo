export function DataTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200">
      <div className="grid grid-cols-4 gap-4 border-b border-slate-100 bg-slate-50 p-4">
        <div className="h-3 animate-pulse rounded bg-slate-200" />
        <div className="h-3 animate-pulse rounded bg-slate-200" />
        <div className="h-3 animate-pulse rounded bg-slate-200" />
        <div className="h-3 animate-pulse rounded bg-slate-200" />
      </div>

      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="grid grid-cols-4 gap-4 border-b border-slate-100 p-4 last:border-b-0">
          <div className="h-4 animate-pulse rounded bg-slate-200/80" />
          <div className="h-4 animate-pulse rounded bg-slate-200/80" />
          <div className="h-4 animate-pulse rounded bg-slate-200/80" />
          <div className="h-4 animate-pulse rounded bg-slate-200/80" />
        </div>
      ))}
    </div>
  )
}
