import { motion } from 'motion/react'
import { ImagePlus, X } from 'lucide-react'
import { CalendarRange, Check, FilterX, Plus, SearchX } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { differenceInCalendarDays, isToday } from 'date-fns'
import { useSearchParams } from 'react-router-dom'
import { ACTIVITY_META, ACTIVITY_ORDER } from '../data/meta'
import type { ActivityType, DailyLog } from '../data/types'
import { describeLog, logDetailLines, logTitle } from '../lib/logs'
import { fadeUp, staggerContainer } from '../lib/motion'
import {
  cn,
  formatDayLabel,
  formatShortDate,
  formatTime,
  parseDateKey,
  pluralize,
  toDateKey,
} from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { Button } from '../components/ui/Button'
import { ClassChip } from '../components/ui/ClassChip'
import { SelectInput, TextArea, TextInput } from '../components/ui/Field'
import { Modal } from '../components/ui/Overlays'
import {
  AvatarStack,
  Badge,
  EmptyState,
  PageHeader,
  Panel,
  SegmentedControl,
} from '../components/ui/primitives'

type RangeFilter = 'all' | 'today' | '7d' | '30d'

interface LogFormState {
  activity: ActivityType
  classId: string
  studentIds: string[]
  teacherId: string
  mealType: string
  sleepStart: string
  sleepEnd: string
  temperature: string
  healthy: string
  symptoms: string
  medicine: string
  category: 'learning' | 'activity' | 'other'
  note: string
  media: string[]
}

const defaultForm = (classId = 'c1', teacherId = 't1'): LogFormState => ({
  activity: 'meal',
  classId,
  studentIds: [],
  teacherId,
  mealType: '',
  sleepStart: '13:00',
  sleepEnd: '14:40',
  temperature: '36.8',
  healthy: 'yes',
  symptoms: '',
  medicine: '',
  category: 'learning',
  note: '',
  media: [],
})

export function DailyLogsPage() {
  const { logs, students, classes, teachers, addLog } = useAppStore()
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [classFilter, setClassFilter] = useState('all')
  const [studentFilter, setStudentFilter] = useState('all')
  const [activityFilter, setActivityFilter] = useState<'all' | ActivityType>('all')
  const [range, setRange] = useState<RangeFilter>('all')

  const [logOpen, setLogOpen] = useState(false)
  const [form, setForm] = useState<LogFormState>(() => defaultForm())
  const [formError, setFormError] = useState('')
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setLogOpen(true)
      const next = new URLSearchParams(searchParams)
      next.delete('new')
      setSearchParams(next, { replace: true })
    }
    // Run once on mount to honour the ?new=1 deep link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filteredLogs = useMemo(() => {
    const now = new Date()
    return logs.filter((log) => {
      if (activityFilter !== 'all' && log.activity !== activityFilter) return false
      if (studentFilter !== 'all' && !log.studentIds.includes(studentFilter)) return false
      if (classFilter !== 'all' && studentFilter === 'all') {
        const classStudentIds = new Set(
          students.filter((s) => s.classId === classFilter).map((s) => s.id),
        )
        const matchesClass = log.studentIds.some((id) => classStudentIds.has(id))
        // Include students who have since moved classes if they were in this class's log history.
        if (!matchesClass) return false
      }
      const d = new Date(log.loggedAt)
      if (range === 'today' && !isToday(d)) return false
      if (range === '7d' && differenceInCalendarDays(now, d) >= 7) return false
      if (range === '30d' && differenceInCalendarDays(now, d) >= 30) return false
      return true
    })
  }, [logs, activityFilter, studentFilter, classFilter, range, students])

  const groups = useMemo(() => {
    const map = new Map<string, DailyLog[]>()
    filteredLogs.forEach((log) => {
      const key = toDateKey(new Date(log.loggedAt))
      const list = map.get(key)
      if (list) list.push(log)
      else map.set(key, [log])
    })
    return Array.from(map.entries())
  }, [filteredLogs])

  const classStudents = students.filter((s) => s.classId === form.classId)
  const filterStudents =
    classFilter === 'all' ? students : students.filter((s) => s.classId === classFilter)
  const teacherName = (id: string) => teachers.find((t) => t.id === id)?.name ?? 'Teacher'

  const resetFilters = () => {
    setClassFilter('all')
    setStudentFilter('all')
    setActivityFilter('all')
    setRange('all')
  }

  const handleClassFilterChange = (value: string) => {
    setClassFilter(value)
    setStudentFilter('all')
  }

  const openNewLog = () => {
    setForm(defaultForm())
    setFormError('')
    setLogOpen(true)
  }

  const handleFormClassChange = (classId: string) => {
    const cls = classes.find((c) => c.id === classId)
    setForm((f) => ({
      ...f,
      classId,
      studentIds: [],
      teacherId: cls?.teacherId ?? f.teacherId,
    }))
  }

  const toggleStudent = (id: string) => {
    setForm((f) => ({
      ...f,
      studentIds: f.studentIds.includes(id)
        ? f.studentIds.filter((s) => s !== id)
        : [...f.studentIds, id],
    }))
    if (formError) setFormError('')
  }

  const handleFiles = (files: FileList | null) => {
    if (!files) return
    const room = 3 - form.media.length
    Array.from(files)
      .slice(0, Math.max(0, room))
      .forEach((file) => {
        const reader = new FileReader()
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setForm((f) =>
              f.media.length >= 3 ? f : { ...f, media: [...f.media, reader.result as string] },
            )
          }
        }
        reader.readAsDataURL(file)
      })
  }

  const submitLog = () => {
    if (form.studentIds.length === 0) {
      setFormError('Pick at least one child for this log.')
      return
    }
    const clsTeacher =
      form.teacherId || classes.find((c) => c.id === form.classId)?.teacherId || 't1'
    const input: Parameters<typeof addLog>[0] = {
      activity: form.activity,
      studentIds: form.studentIds,
      teacherId: clsTeacher,
      note: form.note.trim() || undefined,
    }
    if (form.activity === 'meal') input.mealType = form.mealType.trim() || 'Meal'
    if (form.activity === 'nap') {
      input.sleepStart = combineToday(form.sleepStart)
      input.sleepEnd = combineToday(form.sleepEnd)
    }
    if (form.activity === 'temperature') {
      input.temperature = Number(form.temperature) || 36.8
    }
    if (form.activity === 'health') {
      input.healthy = form.healthy === 'yes'
      input.symptoms = form.symptoms.trim() || undefined
      input.medicine = form.medicine.trim() || undefined
    }
    if (form.activity === 'activity') {
      input.category = form.category
      input.note = form.note.trim() || 'Learning activity'
    }
    if (form.media.length > 0) input.media = form.media
    addLog(input)
    toast({
      title: `${ACTIVITY_META[form.activity].label} log saved`,
      description: `${form.studentIds.length} ${pluralize(form.studentIds.length, 'child', 'children')} added to today's log.`,
    })
    setLogOpen(false)
  }

  const activeFilterCount =
    (classFilter !== 'all' ? 1 : 0) +
    (studentFilter !== 'all' ? 1 : 0) +
    (activityFilter !== 'all' ? 1 : 0) +
    (range !== 'all' ? 1 : 0)

  return (
    <div>
      <PageHeader
        eyebrow={
          <Badge tone="sky">
            <span aria-hidden="true">📒</span> Daily operations
          </Badge>
        }
        title="Daily Logs"
        description="Meals, naps, diaper changes, health checks and learning moments — shared with families in real time."
        actions={
          <Button onClick={openNewLog}>
            <Plus className="size-4.5" strokeWidth={2.6} />
            New log
          </Button>
        }
      />

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-4">
        {/* Filters */}
        <motion.div variants={fadeUp}>
          <Panel className="p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              <SelectInput
                label="Class"
                value={classFilter}
                onChange={(e) => handleClassFilterChange(e.target.value)}
              >
                <option value="all">All classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </SelectInput>
              <SelectInput
                label="Student"
                value={studentFilter}
                onChange={(e) => setStudentFilter(e.target.value)}
              >
                <option value="all">
                  {classFilter === 'all' ? 'All students (pick a class first)' : 'All students'}
                </option>
                {filterStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName}
                  </option>
                ))}
              </SelectInput>
              <SelectInput
                label="Activity type"
                value={activityFilter}
                onChange={(e) => setActivityFilter(e.target.value as 'all' | ActivityType)}
              >
                <option value="all">All activities</option>
                {ACTIVITY_ORDER.map((a) => (
                  <option key={a} value={a}>
                    {ACTIVITY_META[a].label}
                  </option>
                ))}
              </SelectInput>
              <div className="space-y-1.5">
                <span className="block text-[13px] font-bold text-ink">Date range</span>
                <SegmentedControl<RangeFilter>
                  layoutId="logs-range"
                  value={range}
                  onChange={setRange}
                  size="sm"
                  options={[
                    { value: 'all', label: 'All' },
                    { value: 'today', label: 'Today' },
                    { value: '7d', label: '7 days' },
                    { value: '30d', label: '30 days' },
                  ]}
                />
              </div>
            </div>
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3.5">
              <p className="flex items-center gap-2 text-xs font-bold text-ink-2">
                <CalendarRange className="size-4 text-brand" />
                Showing {filteredLogs.length} {pluralize(filteredLogs.length, 'log')}
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10.5px] font-extrabold text-brand-ink">
                    {activeFilterCount} active {pluralize(activeFilterCount, 'filter')}
                  </span>
                )}
              </p>
              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  <FilterX className="size-4" />
                  Reset filters
                </Button>
              )}
            </div>
          </Panel>
        </motion.div>

        {/* Timeline */}
        {groups.length === 0 ? (
          <motion.div variants={fadeUp}>
            <EmptyState
              icon={SearchX}
              title="No logs for these filters"
              description="Try widening the date range or choosing another class."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Reset filters
                </Button>
              }
            />
          </motion.div>
        ) : (
          groups.map(([dateKey, dayLogs]) => {
            const date = parseDateKey(dateKey)
            return (
              <motion.div key={dateKey} variants={fadeUp}>
                <div className="mb-2.5 flex items-center justify-between gap-3 px-1">
                  <h2 className="font-display text-lg font-semibold tracking-[-0.01em] text-ink">
                    {formatDayLabel(date)}
                    <span className="ml-2 text-xs font-bold text-ink-3">
                      {dayLogs.length} {pluralize(dayLogs.length, 'log')}
                    </span>
                  </h2>
                  <span className="text-xs font-bold text-ink-3">{formatShortDate(date)}</span>
                </div>
                <Panel className="divide-y divide-line/70 overflow-hidden">
                  {dayLogs.map((log, idx) => {
                    const meta = ACTIVITY_META[log.activity]
                    const Icon = meta.icon
                    const kids = log.studentIds
                      .map((id) => students.find((s) => s.id === id))
                      .filter(Boolean)
                      .map((s) => ({ name: s!.fullName, tone: s!.avatarTone }))
                    const logClass =
                      classes.find((c) => c.id === students.find((s) => s.id === log.studentIds[0])?.classId) ??
                      classes[0]
                    const details = logDetailLines(log)
                    return (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx * 0.03, 0.25), duration: 0.3 }}
                        className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-surface-2/50 sm:flex-row sm:items-start sm:gap-4 sm:px-5"
                      >
                        <div className="flex w-16 shrink-0 items-center justify-between gap-2 sm:flex-col sm:items-start sm:justify-start sm:pt-0.5">
                          <span className="text-sm font-extrabold text-ink">
                            {formatTime(new Date(log.loggedAt))}
                          </span>
                        </div>
                        <span
                          className={cn(
                            'flex size-11 shrink-0 items-center justify-center rounded-2xl',
                            meta.bubble,
                          )}
                        >
                          <Icon className="size-5" strokeWidth={2.2} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <p className="text-sm font-bold text-ink">{logTitle(log)}</p>
                            <span className="text-ink-3">·</span>
                            <p className="text-sm font-semibold text-ink-2">
                              {describeLog(log)}
                            </p>
                            <ClassChip classRoom={logClass} className="ml-0.5 hidden sm:inline-flex" />
                          </div>
                          {details.length > 1 && (
                            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
                              {details.slice(1).map((d) => (
                                <span key={d.label}>
                                  <span className="font-bold text-ink-3">{d.label}:</span>{' '}
                                  {d.value}
                                </span>
                              ))}
                            </div>
                          )}
                          {log.media && log.media.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {log.media.map((src, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => setLightboxSrc(src)}
                                  className="cursor-pointer overflow-hidden rounded-xl border border-line transition hover:opacity-90"
                                >
                                  <img src={src} alt="Log photo" className="h-16 w-20 object-cover" />
                                </button>
                              ))}
                            </div>
                          )}
                          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
                            <div className="flex items-center gap-2">
                              <AvatarStack people={kids} max={4} size="xs" />
                              <span className="text-xs font-bold text-ink-2">
                                {kids.length <= 3
                                  ? kids.map((k) => k.name).join(', ')
                                  : `${kids
                                      .slice(0, 2)
                                      .map((k) => k.name)
                                      .join(', ')} +${kids.length - 2}`}
                              </span>
                            </div>
                            <span className="text-xs font-semibold text-ink-3">
                              Recorded by {teacherName(log.teacherId)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </Panel>
              </motion.div>
            )
          })
        )}
      </motion.div>

      {/* New log modal */}
      <Modal
        open={logOpen}
        onClose={() => setLogOpen(false)}
        eyebrow={<Badge tone="sky">Daily log</Badge>}
        title="Log a new moment"
        description="Capture meals, naps, health checks and learning activities for the children in your class."
        width="max-w-2xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setLogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitLog}>
              <Check className="size-4" strokeWidth={2.6} />
              Save log
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectInput
              label="Activity type"
              value={form.activity}
              onChange={(e) =>
                setForm({ ...form, activity: e.target.value as ActivityType })
              }
            >
              {ACTIVITY_ORDER.map((a) => (
                <option key={a} value={a}>
                  {ACTIVITY_META[a].label}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              label="Recorded by"
              value={form.teacherId}
              onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} · {t.role}
                </option>
              ))}
            </SelectInput>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectInput
              label="Class"
              value={form.classId}
              onChange={(e) => handleFormClassChange(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.name}
                </option>
              ))}
            </SelectInput>
            <div className="flex items-end">
              <p className="w-full rounded-2xl bg-surface-2 px-3.5 py-2.5 text-xs font-semibold text-ink-2">
                <span className="font-bold text-ink">{form.studentIds.length}</span>{' '}
                {pluralize(form.studentIds.length, 'child', 'children')} selected
              </p>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[13px] font-bold text-ink">
              Select children <span className="font-semibold text-danger">*</span>
            </p>
            <div
              className={cn(
                'flex flex-wrap gap-1.5 rounded-2xl border p-2.5',
                formError ? 'border-danger/60 bg-danger-soft/30' : 'border-line bg-surface-2/50',
              )}
            >
              {classStudents.map((s) => {
                const active = form.studentIds.includes(s.id)
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleStudent(s.id)}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-bold transition',
                      active
                        ? 'border-brand bg-brand-soft text-brand-ink'
                        : 'border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink',
                    )}
                    aria-pressed={active}
                  >
                    {active && <Check className="size-3" strokeWidth={3} />}
                    {s.fullName}
                  </button>
                )
              })}
            </div>
            {formError && <p className="mt-1.5 text-xs font-semibold text-danger">{formError}</p>}
          </div>

          {/* Dynamic fields by activity */}
          {form.activity === 'meal' && (
            <TextInput
              label="What did they eat?"
              placeholder="e.g. Lunch — rice, grilled chicken & greens"
              value={form.mealType}
              onChange={(e) => setForm({ ...form, mealType: e.target.value })}
            />
          )}

          {form.activity === 'nap' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextInput
                label="Slept since"
                type="time"
                value={form.sleepStart}
                onChange={(e) => setForm({ ...form, sleepStart: e.target.value })}
              />
              <TextInput
                label="Slept until"
                type="time"
                value={form.sleepEnd}
                onChange={(e) => setForm({ ...form, sleepEnd: e.target.value })}
              />
            </div>
          )}

          {form.activity === 'temperature' && (
            <TextInput
              label="Temperature (°C)"
              type="number"
              step="0.1"
              min="35"
              max="42"
              value={form.temperature}
              onChange={(e) => setForm({ ...form, temperature: e.target.value })}
              hint="Normal range is 35.0 °C to 42.0 °C."
            />
          )}

          {form.activity === 'health' && (
            <div className="space-y-4">
              <SelectInput
                label="Healthy?"
                value={form.healthy}
                onChange={(e) => setForm({ ...form, healthy: e.target.value })}
              >
                <option value="yes">Yes — feeling well</option>
                <option value="no">No — showing symptoms</option>
              </SelectInput>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextInput
                  label="Symptoms (if any)"
                  placeholder="e.g. Mild runny nose"
                  value={form.symptoms}
                  onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
                />
                <TextInput
                  label="Medicine given (if any)"
                  placeholder="e.g. None — parents notified"
                  value={form.medicine}
                  onChange={(e) => setForm({ ...form, medicine: e.target.value })}
                />
              </div>
            </div>
          )}

          {form.activity === 'activity' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectInput
                label="Activity category"
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as LogFormState['category'],
                  })
                }
              >
                <option value="learning">Learning</option>
                <option value="activity">Outdoor / activity</option>
                <option value="other">Other</option>
              </SelectInput>
              <TextInput
                label="What happened?"
                placeholder="e.g. Phonics circle time — letter Bb"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </div>
          )}

          {form.activity !== 'activity' && (
            <TextArea
              label="Note (optional)"
              placeholder="Anything families should know…"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          )}

          {/* Photos */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-[13px] font-bold text-ink">Photos (optional)</p>
              <span className="text-[11px] font-semibold text-ink-3">{form.media.length}/3</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {form.media.map((src, i) => (
                <div key={i} className="relative">
                  <img
                    src={src}
                    alt={`Attached photo ${i + 1}`}
                    className="h-16 w-20 rounded-xl border border-line object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove photo"
                    onClick={() =>
                      setForm((f) => ({ ...f, media: f.media.filter((_, idx) => idx !== i) }))
                    }
                    className="absolute -right-1.5 -top-1.5 flex size-5 cursor-pointer items-center justify-center rounded-full bg-ink text-surface shadow-sm"
                  >
                    <X className="size-3" strokeWidth={3} />
                  </button>
                </div>
              ))}
              {form.media.length < 3 && (
                <label className="flex h-16 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line-strong bg-surface-2/50 text-ink-3 transition hover:border-brand hover:text-brand-ink">
                  <ImagePlus className="size-4.5" />
                  <span className="text-[10px] font-bold">Add photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleFiles(e.target.files)
                      e.target.value = ''
                    }}
                  />
                </label>
              )}
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!lightboxSrc}
        onClose={() => setLightboxSrc(null)}
        eyebrow={<Badge tone="sky">Photo attachment</Badge>}
        title="Log photo"
        width="max-w-2xl"
      >
        {lightboxSrc && (
          <img
            src={lightboxSrc}
            alt="Log attachment"
            className="w-full rounded-2xl border border-line object-contain"
          />
        )}
      </Modal>
    </div>
  )
}

function combineToday(time: string) {
  const [h, m] = (time || '00:00').split(':').map(Number)
  const d = new Date()
  d.setHours(h || 0, m || 0, 0, 0)
  return d.toISOString()
}
