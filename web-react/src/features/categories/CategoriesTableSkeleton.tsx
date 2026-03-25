export function CategoriesTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border">
      <div className="grid grid-cols-3 gap-4 border-b bg-slate-100 p-4">
        <div className="h-4 animate-pulse rounded bg-slate-300" />
        <div className="h-4 animate-pulse rounded bg-slate-300" />
        <div className="h-4 animate-pulse rounded bg-slate-300" />
      </div>

      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="grid grid-cols-3 gap-4 border-b p-4 last:border-b-0"
        >
          <div className="h-4 animate-pulse rounded bg-slate-200" />
          <div className="h-4 animate-pulse rounded bg-slate-200" />
          <div className="h-8 animate-pulse rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}