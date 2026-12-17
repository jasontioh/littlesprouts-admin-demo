import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { springSoft } from '../../lib/motion'
import { cn } from '../../lib/utils'
import { SparkleDoodle, SunDoodle } from '../decor/Doodles'
import { SproutMark } from '../decor/Logo'
import { NAV_GROUPS } from './nav'

export function Sidebar({
  activeLayoutId,
  onNavigate,
}: {
  activeLayoutId: string
  onNavigate?: () => void
}) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] bg-sidebar p-3.5 text-sidebar-ink shadow-pop">
      {/* Soft decorative shapes */}
      <div className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-sidebar-2/70" />
      <div className="pointer-events-none absolute -left-16 bottom-24 size-36 rounded-full bg-sidebar-2/40" />
      <SparkleDoodle className="pointer-events-none absolute right-7 top-7 size-4 text-sun/70" />
      <SparkleDoodle className="pointer-events-none absolute right-14 top-12 size-2.5 text-sidebar-ink/30" />

      <div className="relative flex items-center gap-3 px-2 pb-5 pt-2">
        <SproutMark className="size-11 drop-shadow-sm" />
        <div className="min-w-0">
          <p className="font-display text-[1.35rem] font-semibold leading-none tracking-[-0.02em] text-sidebar-ink">
            Little Sprouts
          </p>
          <p className="mt-1.5 text-[10px] font-extrabold uppercase tracking-[0.17em] text-sidebar-muted">
            Kindergarten Admin
          </p>
        </div>
      </div>

      <nav className="relative -mx-1 flex-1 space-y-5 overflow-y-auto px-1 pb-2 no-scrollbar" aria-label="Main navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-[10px] font-extrabold uppercase tracking-[0.15em] text-sidebar-muted/80">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[13.5px] font-bold transition-colors duration-200',
                      isActive
                        ? 'text-sidebar-active-ink'
                        : 'text-sidebar-ink/80 hover:bg-sidebar-2/70 hover:text-sidebar-ink',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId={activeLayoutId}
                          transition={springSoft}
                          className="absolute inset-0 rounded-2xl bg-sidebar-active shadow-soft"
                        />
                      )}
                      <item.icon
                        strokeWidth={2.2}
                        className={cn(
                          'relative z-10 size-[18px] shrink-0 transition-transform duration-300 group-hover:scale-110',
                          isActive ? 'text-brand' : 'text-sidebar-muted group-hover:text-sidebar-ink',
                        )}
                      />
                      <span className="relative z-10">{item.label}</span>
                      {isActive && (
                        <span className="relative z-10 ml-auto size-1.5 rounded-full bg-accent" />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="relative mt-3 overflow-hidden rounded-2xl border border-sidebar-line bg-sidebar-2/80 p-3.5">
        <SunDoodle className="pointer-events-none absolute -right-3 -top-3 size-14 text-sun/25" />
        <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.13em] text-sun">
          <Sparkles className="size-3.5" />
          Demo mode
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-sidebar-muted">
          Sample data for a fictional kindergarten — click around and explore freely.
        </p>
      </div>
    </div>
  )
}
