import { animate, motion, useReducedMotion } from 'motion/react'
import { SparkleDoodle } from '../decor/Doodles'
import {
  useEffect,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import type { LucideIcon } from 'lucide-react'
import { AVATAR_TONES, type AvatarTone } from '../../lib/tones'
import { cn, initials } from '../../lib/utils'
import { EASE, springSoft } from '../../lib/motion'

/* ------------------------------------------------------------------ */
/* Badge                                                               */
/* ------------------------------------------------------------------ */

export type BadgeTone =
  | 'brand'
  | 'sun'
  | 'sky'
  | 'coral'
  | 'lav'
  | 'berry'
  | 'mint'
  | 'neutral'
  | 'danger'
  | 'warn'

const BADGE_TONES: Record<BadgeTone, string> = {
  brand: 'bg-brand-soft text-brand-ink',
  sun: 'bg-sun/25 text-ink',
  sky: 'bg-sky/25 text-ink',
  coral: 'bg-accent/20 text-ink',
  lav: 'bg-lav/25 text-ink',
  berry: 'bg-berry/20 text-ink',
  mint: 'bg-mint/25 text-ink',
  neutral: 'border border-line bg-surface-2 text-ink-2',
  danger: 'bg-danger-soft text-danger',
  warn: 'bg-warn-soft text-warn',
}

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-bold leading-none',
        BADGE_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Panel                                                               */
/* ------------------------------------------------------------------ */

export function Panel({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-3xl border border-line bg-surface shadow-card', className)}
      {...props}
    >
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Avatars                                                             */
/* ------------------------------------------------------------------ */

const AVATAR_SIZES = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-[11px]',
  md: 'size-10 text-xs',
  lg: 'size-12 text-sm',
  xl: 'size-16 text-lg',
  '2xl': 'size-24 text-2xl',
} as const

export type AvatarSize = keyof typeof AVATAR_SIZES

export function Avatar({
  name,
  tone,
  size = 'md',
  className,
}: {
  name: string
  tone: AvatarTone
  size?: AvatarSize
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-extrabold tracking-tight',
        AVATAR_TONES[tone],
        AVATAR_SIZES[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}

export function AvatarStack({
  people,
  max = 4,
  size = 'xs',
  className,
}: {
  people: Array<{ name: string; tone: AvatarTone }>
  max?: number
  size?: 'xs' | 'sm' | 'md'
  className?: string
}) {
  const shown = people.slice(0, max)
  const rest = people.length - shown.length
  const restSize =
    size === 'xs' ? 'size-6 text-[10px]' : size === 'sm' ? 'size-8 text-[11px]' : 'size-10 text-xs'
  return (
    <div className={cn('flex items-center -space-x-1.5', className)}>
      {shown.map((person, i) => (
        <Avatar
          key={`${person.name}-${i}`}
          name={person.name}
          tone={person.tone}
          size={size}
          className="ring-2 ring-surface"
        />
      ))}
      {rest > 0 && (
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-full bg-surface-2 font-bold text-ink-2 ring-2 ring-surface',
            restSize,
          )}
        >
          +{rest}
        </span>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Animated number                                                     */
/* ------------------------------------------------------------------ */

export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  className,
}: {
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
}) {
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(reduce ? value : 0)

  useEffect(() => {
    if (reduce) {
      setDisplay(value)
      return
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: EASE,
      onUpdate: (v) => setDisplay(v),
    })
    return () => controls.stop()
  }, [value, reduce])

  return (
    <span className={cn('tabular', className)}>
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Segmented control                                                   */
/* ------------------------------------------------------------------ */

export interface SegmentOption<T extends string> {
  value: T
  label: ReactNode
  count?: number
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  size = 'md',
  className,
}: {
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  layoutId: string
  size?: 'sm' | 'md'
  className?: string
}) {
  return (
    <div
      className={cn(
        'inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-line bg-surface-2 p-1 no-scrollbar',
        className,
      )}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl font-bold transition-colors duration-200',
              size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-1.5 text-[13px]',
              active ? 'text-ink' : 'text-ink-2 hover:text-ink',
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={springSoft}
                className="absolute inset-0 rounded-xl border border-line bg-surface shadow-sm"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                className={cn(
                  'relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none',
                  active ? 'bg-brand-soft text-brand-ink' : 'bg-surface text-ink-3',
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-line-strong/70 bg-surface-2/40 px-6 py-12 text-center',
        className,
      )}
    >
      <div className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-sun-soft text-ink">
        {Icon ? <Icon className="size-6" strokeWidth={2} /> : <SparkleDoodle className="size-7 text-sun" />}
      </div>
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-2">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Page header                                                         */
/* ------------------------------------------------------------------ */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 flex flex-wrap items-center gap-2">{eyebrow}</div>}
        <h1 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.02em] text-ink md:text-[2.5rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-2 md:text-[15px]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  )
}
