import type { HTMLAttributes, PropsWithChildren } from 'react'

type DialogProps = PropsWithChildren<{
  open: boolean
  onOpenChange?: (open: boolean) => void
}>

export function Dialog({ open, children }: DialogProps) {
  if (!open) return null
  return <>{children}</>
}

export function DialogContent({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" aria-modal="true" role="dialog">
      <div
        className={`w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-lg ${className}`}
        {...props}
      >
        {children}
      </div>
    </div>
  )
}

export function DialogHeader({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`space-y-1.5 ${className}`} {...props} />
}

export function DialogTitle({ className = '', ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={`text-lg font-semibold ${className}`} {...props} />
}

export function DialogDescription({ className = '', ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`text-sm text-slate-600 ${className}`} {...props} />
}

export function DialogFooter({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`mt-4 flex justify-end gap-2 ${className}`} {...props} />
}
