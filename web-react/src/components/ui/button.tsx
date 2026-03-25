import type { ButtonHTMLAttributes } from 'react'

type ButtonVariant = 'default' | 'outline' | 'destructive' | 'ghost'
type ButtonSize = 'default' | 'sm' | 'icon'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

function getVariantClass(variant: ButtonVariant) {
  if (variant === 'outline') {
    return 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-100'
  }

  if (variant === 'destructive') {
    return 'bg-red-600 text-white hover:bg-red-700'
  }

  if (variant === 'ghost') {
    return 'bg-transparent text-slate-700 hover:bg-slate-100'
  }

  return 'bg-slate-900 text-white hover:bg-slate-800'
}

function getSizeClass(size: ButtonSize) {
  if (size === 'sm') {
    return 'h-8 px-3 text-xs'
  }

  if (size === 'icon') {
    return 'h-9 w-9 text-sm'
  }

  return 'h-10 px-4 text-sm'
}

export function Button({
  className = '',
  variant = 'default',
  size = 'default',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${getVariantClass(variant)} ${getSizeClass(size)} ${className}`}
      {...props}
    />
  )
}
