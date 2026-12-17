import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, CornerDownLeft, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store/AppStore'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/primitives'
import { ALL_NAV_ITEMS } from './nav'

interface ResultRow {
  key: string
  group: string
  label: string
  sub: string
  kind: 'page' | 'student' | 'class'
  icon?: React.ComponentType<{ className?: string }>
  tone?: Parameters<typeof Avatar>[0]['tone']
  run: () => void
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { students, classes } = useAppStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      window.setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  const go = (to: string) => {
    onClose()
    navigate(to)
  }

  const rows = useMemo<ResultRow[]>(() => {
    const q = query.trim().toLowerCase()
    const match = (text: string) => !q || text.toLowerCase().includes(q)
    const list: ResultRow[] = []

    ALL_NAV_ITEMS.filter((item) => match(item.label) || match(item.description)).forEach((item) => {
      list.push({
        key: `page-${item.to}`,
        group: 'Pages',
        label: item.label,
        sub: item.description,
        kind: 'page',
        icon: item.icon,
        run: () => go(item.to),
      })
    })

    if (q) {
      students
        .filter((s) => match(s.fullName) || match(s.studentId))
        .slice(0, 5)
        .forEach((s) => {
          list.push({
            key: `student-${s.id}`,
            group: 'Students',
            label: s.fullName,
            sub: `${classes.find((c) => c.id === s.classId)?.name ?? 'Student'} · ${s.studentId}`,
            kind: 'student',
            tone: s.avatarTone,
            run: () => go(`/students?student=${s.id}`),
          })
        })
      classes
        .filter((c) => match(c.name) || match(c.ageGroup))
        .forEach((c) => {
          list.push({
            key: `class-${c.id}`,
            group: 'Classes',
            label: c.name,
            sub: `${c.ageGroup} · ${c.room}`,
            kind: 'class',
            run: () => go(`/classes?class=${c.id}`),
          })
        })
    }
    return list
  }, [query, students, classes])

  useEffect(() => {
    setActive(0)
  }, [query])

  if (!open) return null

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, rows.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      rows[active]?.run()
    }
  }

  const grouped = rows.reduce<Record<string, ResultRow[]>>((acc, row) => {
    ;(acc[row.group] ??= []).push(row)
    return acc
  }, {})

  let flatIndex = -1

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-start justify-center p-4 pt-[10vh] sm:pt-[14vh]">
        <motion.div
          className="absolute inset-0 bg-ink/40 backdrop-blur-[4px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search Little Sprouts"
          initial={{ opacity: 0, y: -14, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className="relative w-full max-w-xl overflow-hidden rounded-[26px] border border-line bg-surface shadow-pop"
        >
          <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
            <Search className="size-4.5 shrink-0 text-ink-3" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search pages, students, classes…"
              aria-label="Search pages, students and classes"
              className="h-7 w-full bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-ink-3"
            />
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-line bg-surface-2 px-1.5 py-0.5 text-[10.5px] font-bold text-ink-3 transition hover:text-ink"
            >
              Esc
            </button>
          </div>

          <div className="max-h-[52vh] overflow-y-auto p-2">
            {rows.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="font-display text-lg font-semibold text-ink">
                  Nothing found for “{query}”
                </p>
                <p className="mt-1 text-sm text-ink-2">Try a student name, class, or page title.</p>
              </div>
            ) : (
              Object.entries(grouped).map(([group, groupRows]) => (
                <div key={group} className="mb-1 last:mb-0">
                  <p className="px-3 pb-1.5 pt-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-3">
                    {group}
                  </p>
                  {groupRows.map((row) => {
                    flatIndex += 1
                    const idx = flatIndex
                    const Icon = row.icon
                    return (
                      <button
                        key={row.key}
                        type="button"
                        onMouseEnter={() => setActive(idx)}
                        onClick={row.run}
                        className={cn(
                          'flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                          idx === active ? 'bg-surface-2' : 'hover:bg-surface-2/60',
                        )}
                      >
                        {row.kind === 'student' && row.tone ? (
                          <Avatar name={row.label} tone={row.tone} size="sm" />
                        ) : (
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-ink">
                            {Icon ? (
                              <Icon className="size-4" />
                            ) : (
                              <span className="text-sm">🌱</span>
                            )}
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-ink">{row.label}</span>
                          <span className="block truncate text-xs text-ink-3">{row.sub}</span>
                        </span>
                        {idx === active ? (
                          <CornerDownLeft className="size-3.5 shrink-0 text-ink-3" />
                        ) : (
                          <ArrowRight className="size-3.5 shrink-0 text-transparent" />
                        )}
                      </button>
                    )
                  })}
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between border-t border-line bg-surface-2/50 px-4 py-2.5 text-[11px] font-semibold text-ink-3">
            <span>↑ ↓ to navigate · Enter to open</span>
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-brand" /> Little Sprouts demo
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
