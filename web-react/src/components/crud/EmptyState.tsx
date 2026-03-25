import { Button } from "@/components/ui/button"

type Props = {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: Props) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-10 text-center">
      <p className="text-base font-semibold text-slate-800">{title}</p>

      <p className="mt-2 text-sm text-slate-600">{description}</p>

      {actionLabel && (
        <div className="mt-4">
          <Button onClick={onAction}>{actionLabel}</Button>
        </div>
      )}
    </div>
  )
}
