import { AnimatePresence, motion } from 'motion/react'
import { Bell, CalendarDays, Menu, Moon, Search, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { format } from 'date-fns'
import { cn } from '../../lib/utils'
import { useTheme } from '../../store/ThemeContext'
import { useToast } from '../../store/ToastContext'
import { Avatar } from '../ui/primitives'
import { IconButton } from '../ui/Button'
import { CommandPalette } from './CommandPalette'
import { ALL_NAV_ITEMS } from './nav'

export function Topbar({ onOpenNav }: { onOpenNav: () => void }) {
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useTheme()
  const { toast } = useToast()
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const current =
    ALL_NAV_ITEMS.find(
      (item) =>
        pathname === item.to || (item.to !== '/' && pathname.startsWith(`${item.to}/`)),
    ) ?? ALL_NAV_ITEMS[0]

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur-xl">
        <div className="flex h-[72px] items-center gap-2.5 px-4 sm:gap-3 sm:px-6 lg:px-8">
          <IconButton
            label="Open navigation"
            variant="secondary"
            className="lg:hidden"
            onClick={onOpenNav}
          >
            <Menu className="size-4.5" />
          </IconButton>

          <div className="min-w-0 flex-1">
            <p className="hidden text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-3 md:block">
              Little Sprouts Kindergarten
            </p>
            <p className="truncate font-display text-[1.25rem] font-semibold leading-tight tracking-[-0.01em] text-ink">
              {current.label}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden h-10 min-w-[210px] cursor-pointer items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-3.5 text-[13px] text-ink-3 shadow-sm transition hover:border-line-strong hover:text-ink-2 lg:flex lg:min-w-[270px]"
          >
            <span className="flex items-center gap-2">
              <Search className="size-4" />
              Search anything…
            </span>
            <kbd className="rounded-lg border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-[10.5px] font-bold text-ink-3">
              ⌘K
            </kbd>
          </button>

          <IconButton
            label="Search"
            variant="secondary"
            className="lg:hidden"
            onClick={() => setPaletteOpen(true)}
          >
            <Search className="size-4.5" />
          </IconButton>

          <div className="hidden h-10 items-center gap-2 rounded-2xl border border-line bg-surface px-3.5 text-[13px] font-bold text-ink-2 shadow-sm xl:flex">
            <CalendarDays className="size-4 text-brand" />
            {format(new Date(), 'EEE, d MMM')}
          </div>

          <IconButton label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'} variant="secondary" onClick={toggleTheme}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, rotate: -70, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 70, scale: 0.6 }}
                transition={{ duration: 0.2 }}
                className="flex"
              >
                {theme === 'light' ? <Moon className="size-4.5" /> : <Sun className="size-4.5 text-sun" />}
              </motion.span>
            </AnimatePresence>
          </IconButton>

          <IconButton
            label="Notifications"
            variant="secondary"
            onClick={() =>
              toast({
                title: "You're all caught up!",
                description: 'No new notifications right now.',
                tone: 'info',
              })
            }
          >
            <Bell className="size-4.5" />
            <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-accent ring-2 ring-surface" />
          </IconButton>

          <div className="ml-0.5 hidden items-center gap-2.5 rounded-2xl border border-line bg-surface py-1.5 pl-1.5 pr-3 shadow-sm sm:flex">
            <Avatar name="Olivia Chen" tone="peach" size="sm" />
            <div className="hidden leading-tight md:block">
              <p className="text-[13px] font-bold text-ink">Olivia Chen</p>
              <p className="text-[11px] font-semibold text-ink-3">Principal</p>
            </div>
          </div>
        </div>
      </header>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  )
}

/** Small helper to visually debug layout shell spacing if needed. */
export function ShellDivider({ className }: { className?: string }) {
  return <div className={cn('h-px w-full bg-line', className)} />
}
