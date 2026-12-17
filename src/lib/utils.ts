import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import {
  format,
  isToday,
  isYesterday,
  differenceInCalendarDays,
  formatDistanceToNow,
} from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function initials(name: string) {
  const parts = name
    .replace(/^(Ms\.|Mr\.|Mrs\.|Dr\.)\s+/i, '')
    .trim()
    .split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function firstName(name: string) {
  const cleaned = name.replace(/^(Ms\.|Mr\.|Mrs\.|Dr\.)\s+/i, '')
  return cleaned.split(/\s+/)[0]
}

export function toDateKey(date: Date) {
  return format(date, 'yyyy-MM-dd')
}

export function parseDateKey(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDayLabel(date: Date) {
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'EEE, d MMM')
}

export function formatLongDate(date: Date) {
  return format(date, 'EEEE, d MMMM yyyy')
}

export function formatShortDate(date: Date) {
  return format(date, 'd MMM yyyy')
}

export function formatTime(date: Date) {
  return format(date, 'h:mm a')
}

export function formatLessonTime(time: string) {
  const [h, m] = time.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return format(d, 'h:mm a')
}

export function relativeDayLabel(date: Date) {
  const diff = differenceInCalendarDays(date, new Date())
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff > 1) return format(date, 'EEE, d MMM')
  return format(date, 'EEE, d MMM')
}

export function pluralize(count: number, singular: string, plural?: string) {
  return count === 1 ? singular : (plural ?? `${singular}s`)
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

/** Deterministic pseudo-random in [0, 1) from integer seed. */
export function seeded(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

export function greetingFor(date: Date) {
  const h = date.getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export function timeAgo(value: string | Date) {
  return formatDistanceToNow(new Date(value), { addSuffix: true })
}
