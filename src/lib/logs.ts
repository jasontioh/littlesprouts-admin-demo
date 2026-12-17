import type { DailyLog } from '../data/types'
import { ACTIVITY_META } from '../data/meta'
import { formatTime } from './utils'

export function describeLog(log: DailyLog): string {
  switch (log.activity) {
    case 'meal':
      return log.mealType ?? 'Meal'
    case 'nap':
      if (log.sleepStart && log.sleepEnd) {
        return `${formatTime(new Date(log.sleepStart))} – ${formatTime(new Date(log.sleepEnd))}`
      }
      return 'Nap time'
    case 'diaper':
      return 'Diaper change'
    case 'bath':
      return 'Freshened up'
    case 'temperature':
      return log.temperature != null ? `${log.temperature.toFixed(1)} °C` : 'Checked'
    case 'health':
      return log.healthy === false ? (log.symptoms ?? 'Not feeling well') : 'Healthy'
    case 'activity':
      if (log.category === 'activity' && log.note) {
        return log.note.replace(/^Outdoor play — /, '')
      }
      return log.note ?? 'Learning time'
  }
}

export function logTitle(log: DailyLog): string {
  if (log.activity === 'activity') {
    return log.category === 'activity' ? 'Outdoor play' : 'Learning time'
  }
  return ACTIVITY_META[log.activity].label
}

export function logDetailLines(log: DailyLog): { label: string; value: string }[] {
  const lines: { label: string; value: string }[] = []
  if (log.activity === 'meal' && log.mealType) lines.push({ label: 'Meal', value: log.mealType })
  if (log.activity === 'nap' && log.sleepStart && log.sleepEnd) {
    lines.push({
      label: 'Slept',
      value: `${formatTime(new Date(log.sleepStart))} – ${formatTime(new Date(log.sleepEnd))}`,
    })
  }
  if (log.activity === 'temperature' && log.temperature != null) {
    lines.push({ label: 'Temperature', value: `${log.temperature.toFixed(1)} °C` })
  }
  if (log.activity === 'health') {
    lines.push({ label: 'Healthy', value: log.healthy === false ? 'No' : 'Yes' })
    if (log.symptoms) lines.push({ label: 'Symptoms', value: log.symptoms })
    if (log.medicine) lines.push({ label: 'Medicine', value: log.medicine })
  }
  if (log.activity === 'activity' && log.category) {
    const map = { learning: 'Learning', activity: 'Activity', other: 'Other' } as const
    lines.push({ label: 'Type', value: map[log.category] })
  }
  if (log.activity === 'activity' && log.note) lines.push({ label: 'Note', value: log.note })
  if (log.note && log.activity !== 'activity' && log.activity !== 'health') {
    lines.push({ label: 'Note', value: log.note })
  }
  return lines
}
