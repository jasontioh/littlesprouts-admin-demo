import { motion } from 'motion/react'
import {
  ArrowRight,
  BookOpenCheck,
  CalendarCheck2,
  CalendarDays,
  ChevronRight,
  GraduationCap,
  Megaphone,
  NotebookPen,
  Plus,
} from 'lucide-react'
import { useMemo } from 'react'
import { format, isToday } from 'date-fns'
import { useNavigate } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { ActivityDonut } from '../components/charts/ActivityDonut'
import { AttendanceTrend, type TrendPoint } from '../components/charts/AttendanceTrend'
import {
  CloudDoodle,
  SparkleDoodle,
  SquiggleDoodle,
  SunDoodle,
} from '../components/decor/Doodles'
import { SproutBuddy } from '../components/decor/Logo'
import { Button } from '../components/ui/Button'
import {
  AnimatedNumber,
  Avatar,
  Badge,
  Panel,
} from '../components/ui/primitives'
import { ACTIVITY_META, ACTIVITY_ORDER } from '../data/meta'
import { fadeUp, staggerContainer } from '../lib/motion'
import { describeLog, logTitle } from '../lib/logs'
import {
  cn,
  firstName,
  formatDayLabel,
  formatLessonTime,
  formatLongDate,
  formatTime,
  greetingFor,
  parseDateKey,
  toDateKey,
} from '../lib/utils'
import { useAppStore } from '../store/AppStore'

function StatCard({
  label,
  value,
  decimals = 0,
  suffix = '',
  icon: Icon,
  tile,
  helper,
}: {
  label: string
  value: number
  decimals?: number
  suffix?: string
  icon: LucideIcon
  tile: string
  helper: string
}) {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="rounded-3xl border border-line bg-surface p-5 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="pt-1 text-[13px] font-bold text-ink-2">{label}</p>
        <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-2xl', tile)}>
          <Icon className="size-5" strokeWidth={2.2} />
        </span>
      </div>
      <p className="mt-2 font-display text-[2.45rem] font-semibold leading-none tracking-[-0.02em] text-ink">
        <AnimatedNumber value={value} decimals={decimals} suffix={suffix} />
      </p>
      <p className="mt-2.5 text-xs font-semibold text-ink-3">{helper}</p>
    </motion.div>
  )
}

export function DashboardPage() {
  const {
    students,
    classes,
    teachers,
    logs,
    attendance,
    lessonPlans,
    announcements,
  } = useAppStore()
  const navigate = useNavigate()
  const now = new Date()
  const todayKey = toDateKey(now)

  const todayRecords = attendance.filter((r) => r.date === todayKey)
  let present = 0
  let absent = 0
  todayRecords.forEach((r) =>
    Object.values(r.statuses).forEach((st) => {
      if (st === 'present') present += 1
      else absent += 1
    }),
  )
  const attendanceRate = present + absent > 0 ? (present / (present + absent)) * 100 : 0

  const trend = useMemo<TrendPoint[]>(() => {
    const dates = Array.from(new Set(attendance.map((r) => r.date)))
      .sort()
      .slice(-7)
    return dates.map((date) => {
      const recs = attendance.filter((r) => r.date === date)
      let p = 0
      let a = 0
      recs.forEach((r) =>
        Object.values(r.statuses).forEach((st) => {
          if (st === 'present') p += 1
          else a += 1
        }),
      )
      return {
        label: format(parseDateKey(date), 'EEE'),
        date,
        rate: p + a > 0 ? Math.round((p / (p + a)) * 1000) / 10 : 0,
      }
    })
  }, [attendance])

  const logsToday = logs.filter((l) => isToday(new Date(l.loggedAt)))
  const activityMix = ACTIVITY_ORDER.map((activity) => ({
    activity,
    count: logsToday.filter((l) => l.activity === activity).length,
  })).filter((d) => d.count > 0)

  const recentLogs = logs.slice(0, 6)
  const upcomingPlans = lessonPlans
    .filter((p) => p.date >= todayKey)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
  const drafts = announcements.filter((a) => !a.publishedAt)

  const teacherName = (id: string) => teachers.find((t) => t.id === id)?.name ?? 'Teacher'
  const studentNames = (ids: string[]) => {
    const names = ids
      .map((id) => students.find((s) => s.id === id)?.fullName)
      .filter(Boolean) as string[]
    if (names.length <= 2) return names.join(', ')
    return `${names.slice(0, 2).join(', ')} +${names.length - 2}`
  }

  const latestAnnouncements = [...announcements]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3)

  const nextPlan = upcomingPlans[0]

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-5 md:space-y-6"
    >
      {/* Hero */}
      <motion.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-[32px] border border-line bg-[linear-gradient(115deg,var(--color-sun-soft)_0%,var(--color-surface)_48%,var(--color-accent-soft)_100%)] p-6 shadow-card sm:p-8 lg:p-9"
      >
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-40" />
        <SunDoodle className="pointer-events-none absolute right-[36%] top-6 hidden size-16 text-sun/80 animate-spin-slow lg:block" />
        <CloudDoodle className="pointer-events-none absolute left-[56%] top-9 hidden w-20 text-surface/90 animate-float lg:block" />
        <SparkleDoodle className="pointer-events-none absolute bottom-7 left-[47%] hidden size-5 rotate-12 text-accent/70 animate-breathe lg:block" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/85 px-3 py-1.5 text-xs font-bold text-ink-2 shadow-sm backdrop-blur">
              <CalendarDays className="size-3.5 text-brand" />
              {formatLongDate(now)}
            </span>
            <h1 className="mt-4 font-display text-[2.15rem] font-semibold leading-[1.04] tracking-[-0.025em] text-ink sm:text-[2.6rem] lg:text-[3rem]">
              {greetingFor(now)}, Ms. {firstName('Olivia Chen')}!{' '}
              <span className="relative inline-block whitespace-nowrap">
                <span className="relative z-10">{greetingFor(now).includes('morning') ? '☀️' : '🌱'}</span>
              </span>
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-2 sm:text-[15px]">
              Here&apos;s how our little sprouts are growing today — you have{' '}
              <strong className="font-bold text-ink">{upcomingPlans.length} lesson plans</strong> coming
              up and{' '}
              <strong className="font-bold text-ink">
                {drafts.length} draft {drafts.length === 1 ? 'notice' : 'notices'}
              </strong>{' '}
              ready to send.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Button size="lg" onClick={() => navigate('/daily-logs?new=1')}>
                <Plus className="size-4.5" strokeWidth={2.6} />
                New daily log
              </Button>
              <Button size="lg" variant="secondary" onClick={() => navigate('/attendance')}>
                <CalendarCheck2 className="size-4.5" />
                Take attendance
              </Button>
              <button
                type="button"
                onClick={() => navigate('/lesson-plans')}
                className="group inline-flex cursor-pointer items-center gap-1.5 rounded-2xl px-3 py-2 text-sm font-bold text-ink-2 transition hover:text-ink"
              >
                Lesson plans
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>

          <div className="relative hidden shrink-0 items-center justify-center lg:flex">
            <SproutBuddy className="w-52 animate-float xl:w-60" />
            <div className="absolute -left-6 top-3 -rotate-6 rounded-2xl border border-line bg-surface px-3 py-1.5 text-xs font-extrabold text-ink shadow-soft">
              {students.length} happy learners
            </div>
            <div className="absolute -right-2 bottom-4 rotate-3 rounded-2xl border border-line bg-surface px-3 py-1.5 text-xs font-extrabold text-ink shadow-soft">
              {Math.round(attendanceRate)}% here today
            </div>
          </div>
        </div>
      </motion.section>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Students enrolled"
          value={students.length}
          icon={GraduationCap}
          tile="bg-sun/25 text-ink"
          helper={`Across ${classes.length} classes · ${teachers.length} teachers`}
        />
        <StatCard
          label="Attendance today"
          value={attendanceRate}
          decimals={1}
          suffix="%"
          icon={CalendarCheck2}
          tile="bg-brand-soft text-brand-ink"
          helper={`${present} present · ${absent} absent`}
        />
        <StatCard
          label="Daily logs today"
          value={logsToday.length}
          icon={NotebookPen}
          tile="bg-sky/25 text-ink"
          helper="Meals, naps, learning & care"
        />
        <StatCard
          label="Lesson plans ahead"
          value={upcomingPlans.length}
          icon={BookOpenCheck}
          tile="bg-accent-soft text-ink"
          helper={
            nextPlan
              ? `Next: ${nextPlan.subject} · ${format(parseDateKey(nextPlan.date), 'd MMM')}`
              : 'Nothing scheduled yet'
          }
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <motion.div variants={fadeUp} className="lg:col-span-7 xl:col-span-8">
          <Panel className="h-full p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                  Attendance this week
                </h2>
                <p className="mt-0.5 text-sm text-ink-2">
                  Daily present rate across all classes
                </p>
              </div>
              <Badge tone="sun">Last 7 school days</Badge>
            </div>
            <AttendanceTrend data={trend} />
          </Panel>
        </motion.div>
        <motion.div variants={fadeUp} className="lg:col-span-5 xl:col-span-4">
          <Panel className="h-full p-5 sm:p-6">
            <div className="mb-4">
              <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                Today&apos;s activity mix
              </h2>
              <p className="mt-0.5 text-sm text-ink-2">What our classes have logged so far</p>
            </div>
            <ActivityDonut data={activityMix} total={logsToday.length} centerLabel="logs today" />
          </Panel>
        </motion.div>
      </div>

      {/* Feed + side panels */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <motion.div variants={fadeUp} className="lg:col-span-7">
          <Panel className="h-full p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                  Latest daily logs
                </h2>
                <p className="mt-0.5 text-sm text-ink-2">Fresh moments from the classrooms</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/daily-logs')}>
                View all
                <ChevronRight className="size-4" />
              </Button>
            </div>
            <div className="divide-y divide-line/70">
              {recentLogs.map((log) => {
                const meta = ACTIVITY_META[log.activity]
                const Icon = meta.icon
                return (
                  <div key={log.id} className="flex items-center gap-3.5 py-3 first:pt-1 last:pb-0">
                    <span
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-2xl',
                        meta.bubble,
                      )}
                    >
                      <Icon className="size-[18px]" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">
                        {logTitle(log)}
                        <span className="font-semibold text-ink-2"> · {describeLog(log)}</span>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-ink-3">
                        {studentNames(log.studentIds)} · {teacherName(log.teacherId)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-extrabold text-ink-2">
                        {formatTime(new Date(log.loggedAt))}
                      </p>
                      <p className="text-[11px] font-semibold text-ink-3">
                        {formatDayLabel(new Date(log.loggedAt))}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Panel>
        </motion.div>

        <div className="space-y-5 lg:col-span-5">
          <motion.div variants={fadeUp}>
            <Panel className="p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                    Coming up
                  </h2>
                  <p className="mt-0.5 text-sm text-ink-2">Next lesson plans</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate('/lesson-plans')}>
                  All plans
                  <ChevronRight className="size-4" />
                </Button>
              </div>
              <div className="space-y-2">
                {upcomingPlans.slice(0, 3).map((plan) => {
                  const d = parseDateKey(plan.date)
                  const cls = plan.classIds
                    .map((id) => classes.find((c) => c.id === id)?.name)
                    .filter(Boolean)
                    .join(', ')
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => navigate(`/lesson-plans?plan=${plan.id}`)}
                      className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-transparent p-2 text-left transition hover:border-line hover:bg-surface-2/70"
                    >
                      <span className="flex w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-surface-2 py-1.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wide text-ink-3">
                          {format(d, 'MMM')}
                        </span>
                        <span className="font-display text-xl font-semibold leading-none text-ink">
                          {format(d, 'd')}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-ink">
                          {plan.subject}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-ink-3">
                          {formatLessonTime(plan.time)} · {cls}
                        </span>
                      </span>
                      <Avatar
                        name={teacherName(plan.teacherId)}
                        tone={teachers.find((t) => t.id === plan.teacherId)?.avatarTone ?? 'sage'}
                        size="sm"
                      />
                    </button>
                  )
                })}
              </div>
            </Panel>
          </motion.div>

          <motion.div variants={fadeUp}>
            <Panel className="p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                    Notice board
                  </h2>
                  <p className="mt-0.5 text-sm text-ink-2">Latest announcements</p>
                </div>
                <span className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-ink">
                  <Megaphone className="size-4" />
                </span>
              </div>
              <div className="space-y-2">
                {latestAnnouncements.map((ann) => {
                  const target =
                    ann.kind === 'class'
                      ? (classes.find((c) => c.id === ann.classId)?.name ?? 'Class')
                      : (students.find((s) => s.id === ann.studentId)?.fullName ?? 'Student')
                  return (
                    <button
                      key={ann.id}
                      type="button"
                      onClick={() => navigate('/announcements')}
                      className="flex w-full cursor-pointer items-start gap-3 rounded-2xl p-2 text-left transition hover:bg-surface-2/70"
                    >
                      <span
                        className={cn(
                          'mt-1.5 size-2 shrink-0 rounded-full',
                          ann.publishedAt ? 'bg-brand' : 'bg-sun',
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-ink">
                          {ann.title}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-ink-3">
                          {target} ·{' '}
                          {ann.publishedAt ? 'Published' : 'Draft'}
                        </span>
                      </span>
                      <SquiggleDoodle className="mt-1 hidden w-8 shrink-0 text-line-strong sm:block" />
                    </button>
                  )
                })}
              </div>
            </Panel>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
