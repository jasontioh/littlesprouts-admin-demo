import { motion } from 'motion/react'
import { CalendarCheck2, Check, Save, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { format, isToday } from 'date-fns'
import { useAppStore, summarizeAttendance } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { CLASS_THEMES } from '../lib/tones'
import { cn, formatLongDate, parseDateKey, toDateKey } from '../lib/utils'
import { fadeUp, staggerContainer } from '../lib/motion'
import { Button } from '../components/ui/Button'
import { TextInput } from '../components/ui/Field'
import {
  Avatar,
  Badge,
  PageHeader,
  Panel,
  SegmentedControl,
} from '../components/ui/primitives'

export function AttendancePage() {
  const { students, classes, teachers, attendance, setAttendanceStatus, ensureAttendance } =
    useAppStore()
  const { toast } = useToast()
  const todayKey = toDateKey(new Date())
  const [dateKey, setDateKey] = useState(todayKey)
  const [classId, setClassId] = useState('c1')

  useEffect(() => {
    ensureAttendance(dateKey, classId)
  }, [dateKey, classId, ensureAttendance])

  const cls = classes.find((c) => c.id === classId)!
  const classStudents = useMemo(
    () => students.filter((s) => s.classId === classId),
    [students, classId],
  )
  const record = attendance.find((r) => r.date === dateKey && r.classId === classId)
  const summary = summarizeAttendance(
    record,
    classStudents.map((s) => s.id),
  )

  const classOptions = classes.map((c) => ({
    value: c.id,
    label: `${c.emoji} ${c.name.replace(' Class', '')}`,
  }))

  const selectedDate = parseDateKey(dateKey)
  const savedClass = classes.find((c) => c.id === classId)
  const teacher = teachers.find((t) => t.id === cls.teacherId)

  const pendingCount = classStudents.filter(
    (s) => !record?.statuses[s.id],
  ).length

  const handleSave = () => {
    toast({
      title: 'Attendance saved!',
      description: `${savedClass?.name} · ${format(selectedDate, 'd MMM yyyy')} — ${summary.present} present, ${summary.absent} absent.`,
    })
  }

  return (
    <div>
      <PageHeader
        eyebrow={
          <Badge tone="brand">
            <span aria-hidden="true">✅</span> Daily operations
          </Badge>
        }
        title="Attendance"
        description="Take attendance in seconds and spot absences at a glance across every classroom."
        actions={
          dateKey !== todayKey && (
            <Button variant="secondary" onClick={() => setDateKey(todayKey)}>
              <CalendarCheck2 className="size-4" />
              Jump to today
            </Button>
          )
        }
      />

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-5">
        {/* Controls */}
        <motion.div variants={fadeUp}>
          <Panel className="p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-wrap items-end gap-3">
                <TextInput
                  label="Date"
                  type="date"
                  value={dateKey}
                  max={todayKey}
                  onChange={(e) => e.target.value && setDateKey(e.target.value)}
                  containerClassName="w-[190px]"
                />
                <div className="rounded-2xl bg-surface-2 px-3.5 py-2.5 text-xs font-semibold text-ink-2">
                  <span className="font-bold text-ink">
                    {isToday(selectedDate) ? 'Today' : format(selectedDate, 'EEEE')}
                  </span>{' '}
                  · {formatLongDate(selectedDate)}
                </div>
              </div>
              <SegmentedControl
                options={classOptions}
                value={classId}
                onChange={setClassId}
                layoutId="attendance-class"
                size="sm"
              />
            </div>
          </Panel>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Roster */}
          <motion.div variants={fadeUp} className="lg:col-span-8">
            <Panel className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'flex size-11 items-center justify-center rounded-2xl text-xl',
                      CLASS_THEMES[cls.theme].soft,
                    )}
                    aria-hidden="true"
                  >
                    {cls.emoji}
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                      {cls.name}
                    </h2>
                    <p className="mt-0.5 text-xs font-semibold text-ink-3">
                      {cls.room} · {teacher?.name ?? 'Teacher'} · {classStudents.length} children
                    </p>
                  </div>
                </div>
                <Badge tone={pendingCount > 0 ? 'warn' : 'brand'}>
                  {pendingCount > 0 ? `${pendingCount} not marked` : 'All marked'}
                </Badge>
              </div>

              <div className="divide-y divide-line/70">
                {classStudents.map((student, idx) => {
                  const status = record?.statuses[student.id]
                  return (
                    <motion.div
                      key={student.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.025, 0.25), duration: 0.28 }}
                      className="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2/50 sm:flex-nowrap sm:px-5"
                    >
                      <Avatar name={student.fullName} tone={student.avatarTone} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-ink">{student.fullName}</p>
                        <p className="text-xs font-semibold text-ink-3">
                          {student.studentId} · {student.age} yrs
                        </p>
                      </div>
                      <div className="flex items-center gap-1 rounded-2xl border border-line bg-surface-2 p-1">
                        <button
                          type="button"
                          onClick={() => setAttendanceStatus(dateKey, classId, student.id, 'present')}
                          aria-pressed={status === 'present'}
                          className={cn(
                            'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-all duration-200 active:scale-95',
                            status === 'present'
                              ? 'bg-brand text-on-brand shadow-sm'
                              : 'text-ink-2 hover:bg-surface hover:text-ink',
                          )}
                        >
                          <Check className="size-3.5" strokeWidth={2.8} />
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttendanceStatus(dateKey, classId, student.id, 'absent')}
                          aria-pressed={status === 'absent'}
                          className={cn(
                            'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-all duration-200 active:scale-95',
                            status === 'absent'
                              ? 'border border-danger/30 bg-danger-soft text-danger shadow-sm'
                              : 'text-ink-2 hover:bg-surface hover:text-ink',
                          )}
                        >
                          <X className="size-3.5" strokeWidth={2.8} />
                          Absent
                        </button>
                      </div>
                    </motion.div>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-2/50 px-5 py-4">
                <p className="text-xs font-semibold text-ink-3">
                  Changes save instantly in this demo.
                </p>
                <Button onClick={handleSave}>
                  <Save className="size-4" />
                  Save attendance
                </Button>
              </div>
            </Panel>
          </motion.div>

          {/* Summary side */}
          <div className="space-y-5 lg:col-span-4">
            <motion.div variants={fadeUp}>
              <Panel className="p-5">
                <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                  Today&apos;s summary
                </h2>
                <p className="mt-0.5 text-sm text-ink-2">{cls.name}</p>
                <div className="mt-4 flex items-center gap-5">
                  <div className="relative size-[124px] shrink-0">
                    <svg viewBox="0 0 120 120" className="size-full -rotate-90">
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke="var(--color-surface-3)"
                        strokeWidth="12"
                      />
                      <motion.circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke="#3B9A72"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 50}
                        initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
                        animate={{
                          strokeDashoffset:
                            2 * Math.PI * 50 * (1 - summary.rate / 100),
                        }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-display text-[1.7rem] font-semibold leading-none text-ink">
                        {summary.rate.toFixed(0)}%
                      </span>
                      <span className="mt-1 text-[10.5px] font-extrabold uppercase tracking-wide text-ink-3">
                        present
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-8 items-center justify-center rounded-xl bg-brand-soft text-brand-ink">
                        <Check className="size-4" strokeWidth={2.8} />
                      </span>
                      <div>
                        <p className="text-lg font-extrabold leading-none text-ink">{summary.present}</p>
                        <p className="text-[11px] font-bold text-ink-3">Present</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-8 items-center justify-center rounded-xl bg-danger-soft text-danger">
                        <X className="size-4" strokeWidth={2.8} />
                      </span>
                      <div>
                        <p className="text-lg font-extrabold leading-none text-ink">{summary.absent}</p>
                        <p className="text-[11px] font-bold text-ink-3">Absent</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Panel>
            </motion.div>

            <motion.div variants={fadeUp}>
              <Panel className="p-5">
                <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                  All classes
                </h2>
                <p className="mt-0.5 text-sm text-ink-2">
                  {isToday(selectedDate) ? 'Today' : format(selectedDate, 'd MMM')} at a glance
                </p>
                <div className="mt-4 space-y-4">
                  {classes.map((c) => {
                    const kids = students.filter((s) => s.classId === c.id)
                    const rec = attendance.find((r) => r.date === dateKey && r.classId === c.id)
                    const s = summarizeAttendance(
                      rec,
                      kids.map((k) => k.id),
                    )
                    const theme = CLASS_THEMES[c.theme]
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setClassId(c.id)}
                        className={cn(
                          'block w-full cursor-pointer rounded-2xl border p-3 text-left transition',
                          c.id === classId
                            ? 'border-brand/40 bg-brand-soft/40'
                            : 'border-transparent hover:border-line hover:bg-surface-2/60',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 text-[13px]">
                          <span className="flex items-center gap-2 font-bold text-ink">
                            <span aria-hidden="true">{c.emoji}</span>
                            {c.name}
                          </span>
                          <span className="tabular text-xs font-extrabold text-ink-2">
                            {s.rate.toFixed(0)}%
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-3">
                          <motion.div
                            className={cn('h-full rounded-full', theme.bar)}
                            initial={{ width: 0 }}
                            animate={{ width: `${s.rate}%` }}
                            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] font-semibold text-ink-3">
                          {s.present} present · {s.absent} absent
                        </p>
                      </button>
                    )
                  })}
                </div>
              </Panel>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
