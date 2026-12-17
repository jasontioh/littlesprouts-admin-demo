import { cn } from '../../lib/utils'

export function SunDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" className={cn('shrink-0', className)} aria-hidden="true">
      <circle cx="48" cy="48" r="22" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="5" strokeLinecap="round">
        <path d="M48 8v10" />
        <path d="M48 78v10" />
        <path d="M8 48h10" />
        <path d="M78 48h10" />
        <path d="M19.7 19.7l7.1 7.1" />
        <path d="M69.2 69.2l7.1 7.1" />
        <path d="M76.3 19.7l-7.1 7.1" />
        <path d="M26.8 69.2l-7.1 7.1" />
      </g>
    </svg>
  )
}

export function CloudDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 64" className={cn('shrink-0', className)} aria-hidden="true">
      <path
        d="M24 54C11 54 4 45 6 36C8 28 16 24 24 25C27 13 38 6 51 7C63 8 72 16 74 27C85 24 96 30 99 40C102 48 96 54 86 54H24Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function SparkleDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('shrink-0', className)} aria-hidden="true">
      <path
        d="M20 2l4.6 12.4L37 19l-12.4 4.6L20 36l-4.6-12.4L3 19l12.4-4.6L20 2Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function SquiggleDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 24" className={cn('shrink-0', className)} aria-hidden="true">
      <path
        d="M4 14C14 4 22 4 32 14C42 24 50 24 60 14C70 4 78 4 88 14C98 24 106 24 116 14C124 6 132 6 136 12"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

export function HeartDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('shrink-0', className)} aria-hidden="true">
      <path
        d="M16 27C8 21 3 16 3 10.5C3 6.4 6.2 3.5 10 3.5C12.6 3.5 14.8 4.9 16 7C17.2 4.9 19.4 3.5 22 3.5C25.8 3.5 29 6.4 29 10.5C29 16 24 21 16 27Z"
        fill="currentColor"
      />
    </svg>
  )
}
