import { motion } from 'motion/react'
import {
  ArrowRight,
  BookOpenCheck,
  CalendarCheck2,
  ChevronRight,
  Clock,
  MapPin,
  Users,
} from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CLASS_THEMES, type ClassTheme } from '../lib/tones'
import { fadeUp, staggerContainer } from '../lib/motion'
import {
  cn,
  formatLessonTime,
  parseDateKey,
  relativeDayLabel,
  toDateKey,
} from '../lib/utils'
import { useAppStore, summarizeAttendance } from '../store/AppStore'
import { ClassChip } from '../components/ui/ClassChip'
import { Drawer } from '../components/ui/Overlays'
import {
  Avatar,
  AvatarStack,
  Badge,
  PageHeader,
} from '../components/ui/primitives'

const THEME_GRADIENT: Record<ClassTheme, string> = {
  sun: 'bg-[linear-gradient(135deg,var(--color-sun-soft),var(--color-surface)_65%)]',
  sky: 'bg-[linear-gradient(135deg,var(--color-sky-soft),var(--color-surface)_65%)]',
  coral: 'bg-[linear-gradient(135deg,var(--color-accent-soft),var(--color-surface)_65%)]',
  leaf: 'bg-[linear-gradient(135deg,var(--color-brand-soft),var(--color-surface)_65%)]',
}

export function ClassesPage() {
  const { classes, teachers, students, attendance, lessonPlans } = useAppStore()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const todayKey = toDateKey(new Date())

  const selectedId = searchParams.get('class')
  const selected = classes.find((c) => c.id === selectedId) ?? null

  const openClass = (id: string) => {
    const next = new URLSearchParams(searchParams)
    next.set('class', id)
    setSearchParams(next)
  }
  const closeDrawer = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('class')
    setSearchParams(next, { replace: true })
  }

  const statsFor = (classId: string) => {
    const kids = students.filter((s) => s.classId === classId)
    const todayRecord = attendance.find((r) => r.date === todayKey && r.classId === classId)
    const todaySummary = summarizeAttendance(
      todayRecord,
      kids.map((k) => k.id),
    )
    let p = 0
    let a = 0
    attendance
      .filter((r) => r.classId === classId)
      .forEach((r) =>
        kids.forEach((k) => {
          if (r.statuses[k.id] === 'present') p += 1
          else if (r.statuses[k.id] === 'absent') a += 1
        }),
      )
    const avgRate = p + a > 0 ? Math.round((p / (p + a)) * 100) : 0
    return { kids, todaySummary, avgRate }
  }

  const selectedStats = selected ? statsFor(selected.id) : null
  const selectedTeacher = selected
    ? teachers.find((t) => t.id === selected.teacherId)
    : undefined
  const selectedPlans = useMemo(() => {
    if (!selected) return []
    return lessonPlans
      .filter((p) => p.classIds.includes(selected.id) && p.date >= todayKey)
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
      .slice(0, 3)
  }, [selected, lessonPlans, todayKey])

  return (
    <div>
      <PageHeader
        eyebrow={
          <Badge tone="brand">
            <span aria-hidden="true">🏫</span> Our community
          </Badge>
        }
        title="Classes"
        description="Four cosy classrooms, each with its own teacher, rhythm and little community."
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-5 md:grid-cols-2"
      >
        {classes.map((cls) => {
          const teacher = teachers.find((t) => t.id === cls.teacherId)
          const { kids, todaySummary, avgRate } = statsFor(cls.id)
          const theme = CLASS_THEMES[cls.theme]
          return (
            <motion.button
              key={cls.id}
              type="button"
              variants={fadeUp}
              whileHover={{ y: -5 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              onClick={() => openClass(cls.id)}
              className={cn(
                'group relative cursor-pointer overflow-hidden rounded-[28px] border border-line p-5 text-left shadow-card sm:p-6',
                THEME_GRADIENT[cls.theme],
              )}
            >
              <div className="paper-dots pointer-events-none absolute inset-0 opacity-35" />
              <div className="relative">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <span
                      className="flex size-16 items-center justify-center rounded-[22px] bg-surface text-3xl shadow-soft transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"
                      aria-hidden="true"
                    >
                      {cls.emoji}
                    </span>
                    <div>
                      <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.015em] text-ink">
                        {cls.name}
                      </h2>
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-ink-2">
                        <MapPin className="size-3.5 text-ink-3" />
                        {cls.room}
                      </p>
                    </div>
                  </div>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-surface/80 text-ink-2 shadow-sm transition group-hover:bg-surface group-hover:text-ink">
                    <ChevronRight className="size-4" />
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Badge tone="neutral">{cls.ageGroup}</Badge>
                  <Badge tone="neutral">{kids.length} little sprouts</Badge>
                </div>

                {teacher && (
                  <div className="mt-4 flex items-center gap-2.5">
                    <Avatar name={teacher.name} tone={teacher.avatarTone} size="sm" />
                    <div className="leading-tight">
                      <p className="text-[13px] font-bold text-ink">{teacher.name}</p>
                      <p className="text-[11px] font-semibold text-ink-3">
                        {teacher.role}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-5 rounded-2xl border border-line/80 bg-surface/70 p-3.5 backdrop-blur-sm">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-ink-2">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarCheck2 className="size-3.5 text-brand" />
                      Attendance today
                    </span>
                    <span className="tabular font-extrabold text-ink">
                      {todaySummary.rate.toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-3">
                    <motion.div
                      className={cn('h-full rounded-full', theme.bar)}
                      initial={{ width: 0 }}
                      animate={{ width: `${todaySummary.rate}%` }}
                      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <AvatarStack
                      people={kids.map((k) => ({ name: k.fullName, tone: k.avatarTone }))}
                      max={6}
                      size="xs"
                    />
                    <span className="text-[11px] font-bold text-ink-3">Avg {avgRate}%</span>
                  </div>
                </div>

                <p className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-extrabold text-ink">
                  Meet the class
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </motion.button>
          )
        })}
      </motion.div>

      <Drawer
        open={!!selected}
        onClose={closeDrawer}
        eyebrow={
          selected ? (
            <>
              <ClassChip classRoom={selected} />
              <Badge tone="neutral">{selected.ageGroup}</Badge>
            </>
          ) : undefined
        }
        title={selected?.name ?? ''}
      >
        {selected && selectedStats && (
          <div className="space-y-6">
            <div
              className={cn(
                'relative overflow-hidden rounded-3xl border border-line p-5',
                THEME_GRADIENT[selected.theme],
              )}
            >
              <div className="paper-dots pointer-events-none absolute inset-0 opacity-35" />
              <div className="relative flex items-center gap-4">
                <span className="flex size-16 items-center justify-center rounded-[22px] bg-surface text-3xl shadow-soft">
                  {selected.emoji}
                </span>
                <div>
                  <p className="font-display text-2xl font-semibold leading-tight text-ink">
                    {selected.name}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink-2">
                    {selected.room} · {selected.ageGroup}
                  </p>
                  {selectedTeacher && (
                    <div className="mt-2.5 flex items-center gap-2">
                      <Avatar
                        name={selectedTeacher.name}
                        tone={selectedTeacher.avatarTone}
                        size="xs"
                      />
                      <span className="text-xs font-bold text-ink">
                        {selectedTeacher.name} · {selectedTeacher.role}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-line bg-surface-2/50 p-3.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink-3">
                  Students
                </p>
                <p className="mt-1 font-display text-2xl font-semibold leading-none text-ink">
                  {selectedStats.kids.length}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-surface-2/50 p-3.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink-3">
                  Here today
                </p>
                <p className="mt-1 font-display text-2xl font-semibold leading-none text-ink">
                  {selectedStats.todaySummary.present}
                  <span className="text-sm font-bold text-ink-3">
                    /{selectedStats.kids.length}
                  </span>
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-surface-2/50 p-3.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink-3">
                  Avg attendance
                </p>
                <p className="mt-1 font-display text-2xl font-semibold leading-none text-ink">
                  {selectedStats.avgRate}%
                </p>
              </div>
            </div>

            <section>
              <h3 className="mb-2.5 flex items-center gap-2 font-display text-lg font-semibold text-ink">
                <Users className="size-4.5 text-brand" /> Little sprouts
              </h3>
              <div className="divide-y divide-line/70 rounded-2xl border border-line bg-surface-2/40 px-4">
                {selectedStats.kids.map((kid) => (
                  <button
                    key={kid.id}
                    type="button"
                    onClick={() => navigate(`/students?student=${kid.id}`)}
                    className="flex w-full cursor-pointer items-center gap-3 py-3 text-left transition hover:opacity-80"
                  >
                    <Avatar name={kid.fullName} tone={kid.avatarTone} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-ink">
                        {kid.fullName}
                      </span>
                      <span className="block text-xs font-semibold text-ink-3">
                        {kid.age} yrs · {kid.studentId}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-ink-3" />
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h3 className="mb-2.5 flex items-center gap-2 font-display text-lg font-semibold text-ink">
                <BookOpenCheck className="size-4.5 text-accent" /> Upcoming lessons
              </h3>
              {selectedPlans.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-line-strong/70 p-4 text-sm text-ink-3">
                  No upcoming lesson plans for this class yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedPlans.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => navigate(`/lesson-plans?plan=${plan.id}`)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface-2/50 p-3.5 text-left transition hover:bg-surface-2"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-ink">
                        <Clock className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-ink">
                          {plan.subject}
                        </span>
                        <span className="block text-xs font-semibold text-ink-3">
                          {relativeDayLabel(parseDateKey(plan.date))} ·{' '}
                          {formatLessonTime(plan.time)}
                        </span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-ink-3" />
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </Drawer>
    </div>
  )
}
