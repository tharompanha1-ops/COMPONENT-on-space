import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

type Variant = 'primary' | 'acrylic' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  children: ReactNode
}

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 text-[13px] min-h-[36px]',
  md: 'px-4 text-sm min-h-[42px]',
  lg: 'px-5 text-[15px] min-h-[48px] rounded-2xl',
}

export function Button({ variant = 'acrylic', size = 'md', className, children, ...rest }: ButtonProps) {
  const variantClass =
    variant === 'primary'
      ? 'btn-primary'
      : variant === 'ghost'
        ? 'btn-ghost'
        : variant === 'danger'
          ? 'btn-danger'
          : 'btn-acrylic'
  return (
    <button type="button" className={cn('btn', variantClass, sizeClasses[size], className)} {...rest}>
      {children}
    </button>
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string // aria-label (required — accessibility)
  active?: boolean
  size?: 'md' | 'lg'
  children: ReactNode
}

export function IconButton({ label, active, size = 'md', className, children, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      data-active={active}
      className={cn(
        'icon-btn btn-acrylic',
        size === 'lg' && 'w-[50px] h-[50px] min-w-[50px] rounded-2xl',
        active && 'ring-1 ring-accent2',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
