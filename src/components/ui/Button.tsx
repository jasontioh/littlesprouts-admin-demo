import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'accent' | 'danger'
type Size = 'sm' | 'md' | 'lg' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-brand text-on-brand hover:bg-brand-hover shadow-[0_10px_22px_-12px_var(--color-brand)]',
  secondary:
    'border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2 shadow-sm',
  ghost: 'text-ink-2 hover:bg-surface-2 hover:text-ink',
  soft: 'bg-brand-soft text-brand-ink hover:bg-brand/15',
  accent:
    'border border-accent/30 bg-accent-soft text-ink hover:bg-accent/20 shadow-[0_10px_22px_-14px_var(--color-accent)]',
  danger: 'bg-danger-soft text-danger hover:bg-danger/15',
}

const SIZES: Record<Size, string> = {
  sm: 'h-9 rounded-xl px-3.5 text-[13px]',
  md: 'h-10 rounded-2xl px-4 text-sm',
  lg: 'h-12 rounded-2xl px-5 text-[15px]',
  icon: 'size-10 rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap font-bold transition-[transform,background-color,border-color,color,box-shadow] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  )
}

export function IconButton({
  label,
  className,
  variant = 'secondary',
  ...props
}: ButtonProps & { label: string }) {
  return (
    <Button
      variant={variant}
      size="icon"
      aria-label={label}
      title={label}
      className={cn('relative', className)}
      {...props}
    />
  )
}
