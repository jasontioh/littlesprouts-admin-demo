import {
  Baby,
  HeartPulse,
  MoonStar,
  ShowerHead,
  Sparkles,
  Thermometer,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react'
import type { ActivityType } from './types'

export interface ActivityMeta {
  label: string
  shortLabel: string
  icon: LucideIcon
  /** Soft bubble for icons / chips */
  bubble: string
  /** Slightly stronger tile for larger feature areas */
  tile: string
  /** Hex for charts (legible in light & dark) */
  color: string
}

export const ACTIVITY_META: Record<ActivityType, ActivityMeta> = {
  meal: {
    label: 'Meal',
    shortLabel: 'Meals',
    icon: UtensilsCrossed,
    bubble: 'bg-sun/25 text-ink',
    tile: 'bg-sun-soft text-ink',
    color: '#F2B84B',
  },
  nap: {
    label: 'Nap',
    shortLabel: 'Naps',
    icon: MoonStar,
    bubble: 'bg-lav/25 text-ink',
    tile: 'bg-lav-soft text-ink',
    color: '#9B8BDB',
  },
  diaper: {
    label: 'Diaper',
    shortLabel: 'Diapers',
    icon: Baby,
    bubble: 'bg-sky/25 text-ink',
    tile: 'bg-sky-soft text-ink',
    color: '#7FB4DD',
  },
  bath: {
    label: 'Bath',
    shortLabel: 'Baths',
    icon: ShowerHead,
    bubble: 'bg-mint/25 text-ink',
    tile: 'bg-mint-soft text-ink',
    color: '#57B39C',
  },
  temperature: {
    label: 'Temperature',
    shortLabel: 'Temperature',
    icon: Thermometer,
    bubble: 'bg-accent/25 text-ink',
    tile: 'bg-accent-soft text-ink',
    color: '#EE855C',
  },
  health: {
    label: 'Health',
    shortLabel: 'Health',
    icon: HeartPulse,
    bubble: 'bg-berry/25 text-ink',
    tile: 'bg-berry-soft text-ink',
    color: '#D9738F',
  },
  activity: {
    label: 'Learning & Play',
    shortLabel: 'Learning & Play',
    icon: Sparkles,
    bubble: 'bg-brand/20 text-ink',
    tile: 'bg-brand-soft text-ink',
    color: '#3B9A72',
  },
}

export const ACTIVITY_ORDER: ActivityType[] = [
  'meal',
  'activity',
  'nap',
  'diaper',
  'health',
  'temperature',
  'bath',
]
