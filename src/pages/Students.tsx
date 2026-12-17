import { motion } from 'motion/react'
import { Download } from 'lucide-react'
import {
  CalendarCheck2,
  Car,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  SearchX,
  Star,
  UserPlus,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ACTIVITY_META } from '../data/meta'
import type { Student } from '../data/types'
import { describeLog, logTitle } from '../lib/logs'
import { fadeUp, staggerContainer } from '../lib/motion'
import {
  cn,
  formatDayLabel,
  formatShortDate,
  formatTime,
  toDateKey,
} from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { Button } from '../components/ui/Button'
import { ClassChip } from '../components/ui/ClassChip'
import { SelectInput, TextArea, TextInput } from '../components/ui/Field'
import { Drawer, Modal } from '../components/ui/Overlays'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  Panel,
  SegmentedControl,
} from '../components/ui/primitives'

export function StudentsPage() {
  const {
    students,
    classes,
    teachers,
    guardians,
    logs,
    attendance,
    addStudent,
  } = useAppStore()
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [classFilter, setClassFilter] = useState<string>('all')
  const [addOpen, setAddOpen] = useState(false)

  const [form, setForm] = useState({
    fullName: '',
    age: '4',
    classId: 'c1',
    address: '',
  })
  const [error, setError] = useState('')

  const selectedId = searchParams.get('student')
  const selected = students.find((s) => s.id === selectedId) ?? null

  const openStudent = (id: string) => {
    const next = new URLSearchParams(searchParams)
    next.set('student', id)
    setSearchParams(next)
  }
  const closeDrawer = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('student')
    setSearchParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return students.filter((s) => {
      if (classFilter !== 'all' && s.classId !== classFilter) return false
      if (!q) return true
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        (classes.find((c) => c.id === s.classId)?.name.toLowerCase().includes(q) ?? false)
      )
    })
  }, [students, classes, query, classFilter])

  const classOptions = [
    { value: 'all', label: 'All', count: students.length },
    ...classes.map((c) => ({
      value: c.id,
      label: `${c.emoji} ${c.name.replace(' Class', '')}`,
      count: students.filter((s) => s.classId === c.id).length,
    })),
  ]

  const getClass = (id: string) => classes.find((c) => c.id === id)!
  const guardiansFor = (studentId: string) =>
    guardians.filter((g) => g.studentIds.includes(studentId))
  const teacherName = (id: string) => teachers.find((t) => t.id === id)?.name ?? 'Teacher'

  const exportCsv = () => {
    const escapeCell = (value: string | number | undefined) => {
      const text = String(value ?? '')
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
    }
    const header = [
      'Student ID',
      'Full Name',
      'Age',
      'Class',
      'Age Group',
      'Guardians',
      'Address',
      'Pick-up Plates',
      'Joined',
      'Allergies',
    ]
    const rows = students.map((s) => {
      const cls = classes.find((c) => c.id === s.classId)
      const gs = guardians
        .filter((g) => g.studentIds.includes(s.id))
        .map(
          (g) =>
            `${g.fullName} (${g.relationship}${g.primaryContact ? ', primary' : ''}) — ${g.phone}, ${g.email}`,
        )
        .join(' | ')
      return [
        s.studentId,
        s.fullName,
        s.age,
        cls?.name ?? '',
        cls?.ageGroup ?? '',
        gs,
        s.address,
        s.approvedPlates.join(', '),
        s.joinedOn,
        s.allergies ?? '',
      ]
    })
    const csv = [header, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `littlesprouts-students-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast({
      title: 'Students exported!',
      description: `${students.length} students saved as CSV — opens in Excel or Google Sheets.`,
    })
  }

  const handleAdd = () => {
    if (!form.fullName.trim()) {
      setError('Please enter the child’s full name.')
      return
    }
    const age = Number(form.age)
    if (!age || age < 2 || age > 7) {
      setError('Age should be between 2 and 7.')
      return
    }
    const created = addStudent({
      fullName: form.fullName.trim(),
      age,
      classId: form.classId,
      address: form.address,
    })
    toast({
      title: `${created.fullName} joined ${getClass(form.classId).name}!`,
      description: 'The student profile has been added to the demo roster.',
    })
    setAddOpen(false)
    setForm({ fullName: '', age: '4', classId: 'c1', address: '' })
    setError('')
  }

  return (
    <div>
      <PageHeader
        eyebrow={
          <Badge tone="sun">
            <span aria-hidden="true">🌱</span> Our community
          </Badge>
        }
        title="Students"
        description="Every little sprout in our care — profiles, class placements, guardians and pick-up details."
        actions={
          <>
            <Button variant="secondary" onClick={exportCsv}>
              <Download className="size-4" />
              Export CSV
            </Button>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="size-4.5" strokeWidth={2.6} />
              Add student
            </Button>
          </>
        }
      />

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-4">
        <motion.div variants={fadeUp}>
          <Panel className="p-3.5 sm:p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or student ID…"
                  aria-label="Search students"
                  className="h-11 w-full rounded-2xl border border-line bg-surface-2/70 pl-10 pr-3.5 text-sm text-ink outline-none transition placeholder:text-ink-3 focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/15"
                />
              </div>
              <SegmentedControl
                options={classOptions}
                value={classFilter}
                onChange={setClassFilter}
                layoutId="students-class-filter"
                size="sm"
              />
            </div>
          </Panel>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Panel className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                  {classFilter === 'all' ? 'All students' : getClass(classFilter).name}
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-ink-3">
                  Showing {filtered.length} of {students.length} little sprouts
                </p>
              </div>
              <span className="hidden items-center gap-2 text-xs font-bold text-ink-3 sm:flex">
                <span className="size-1.5 rounded-full bg-brand" />
                Demo roster
              </span>
            </div>

            {filtered.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={SearchX}
                  title="No students match your filters"
                  description="Try a different name or clear the class filter to see everyone."
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setQuery('')
                        setClassFilter('all')
                      }}
                    >
                      Clear filters
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead>
                      <tr className="text-[10.5px] uppercase tracking-[0.11em] text-ink-3">
                        <th className="px-5 py-3 font-extrabold">Student</th>
                        <th className="px-4 py-3 font-extrabold">Class</th>
                        <th className="px-4 py-3 font-extrabold">Age</th>
                        <th className="px-4 py-3 font-extrabold">Guardians</th>
                        <th className="hidden px-4 py-3 font-extrabold xl:table-cell">
                          Pick-up plates
                        </th>
                        <th className="px-5 py-3 text-right font-extrabold">Profile</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((student, idx) => {
                        const cls = getClass(student.classId)
                        const gs = guardiansFor(student.id)
                        return (
                          <motion.tr
                            key={student.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: Math.min(idx * 0.025, 0.3), duration: 0.3 }}
                            onClick={() => openStudent(student.id)}
                            className="group cursor-pointer border-t border-line/60 transition-colors hover:bg-surface-2/60"
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <Avatar name={student.fullName} tone={student.avatarTone} size="md" />
                                <div className="min-w-0">
                                  <p className="truncate font-bold text-ink">{student.fullName}</p>
                                  <p className="text-xs font-semibold text-ink-3">
                                    {student.studentId}
                                    {student.allergies && (
                                      <span className="ml-2 rounded-full bg-berry-soft px-1.5 py-0.5 text-[10px] font-bold text-ink">
                                        Allergy note
                                      </span>
                                    )}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <ClassChip classRoom={cls} />
                            </td>
                            <td className="px-4 py-3.5 font-bold text-ink-2">{student.age} yrs</td>
                            <td className="px-4 py-3.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {gs.slice(0, 2).map((g) => (
                                  <span
                                    key={g.id}
                                    className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-1 text-[11.5px] font-bold text-ink-2"
                                  >
                                    {g.fullName.split(' ')[0]}
                                    {g.primaryContact && (
                                      <Star className="size-3 fill-sun text-sun" />
                                    )}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="hidden px-4 py-3.5 xl:table-cell">
                              <div className="flex flex-wrap gap-1.5">
                                {student.approvedPlates.length > 0 ? (
                                  student.approvedPlates.map((p) => (
                                    <span
                                      key={p}
                                      className="rounded-lg border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] font-bold text-ink-2"
                                    >
                                      {p}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-xs text-ink-3">—</span>
                                )}
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <span className="inline-flex size-8 items-center justify-center rounded-xl bg-surface-2 text-ink-3 transition group-hover:bg-brand-soft group-hover:text-brand-ink">
                                <ChevronRight className="size-4" />
                              </span>
                            </td>
                          </motion.tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="space-y-2.5 p-3.5 md:hidden">
                  {filtered.map((student) => (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => openStudent(student.id)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface-2/50 p-3 text-left transition hover:bg-surface-2"
                    >
                      <Avatar name={student.fullName} tone={student.avatarTone} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-ink">{student.fullName}</p>
                        <p className="mt-0.5 truncate text-xs text-ink-3">
                          {student.age} yrs · {getClass(student.classId).name}
                        </p>
                      </div>
                      <ChevronRight className="size-4 shrink-0 text-ink-3" />
                    </button>
                  ))}
                </div>
              </>
            )}
          </Panel>
        </motion.div>
      </motion.div>

      {/* Student detail drawer */}
      <StudentDrawer
        student={selected}
        onClose={closeDrawer}
        classes={classes}
        guardians={guardians.filter((g) => selected && g.studentIds.includes(selected.id))}
        attendance={attendance}
        logs={logs.filter((l) => selected && l.studentIds.includes(selected.id))}
        teacherName={teacherName}
      />

      {/* Add student modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        eyebrow={<Badge tone="sun">New enrolment</Badge>}
        title="Add a little sprout"
        description="Create a demo student profile. You can add guardians and pick-up plates from the student page later."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd}>
              <UserPlus className="size-4" />
              Add student
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextInput
            label="Full name"
            placeholder="e.g. Ella Thompson"
            value={form.fullName}
            onChange={(e) => {
              setForm({ ...form, fullName: e.target.value })
              if (error) setError('')
            }}
            error={error && !form.fullName.trim() ? error : undefined}
            autoFocus
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextInput
              label="Age"
              type="number"
              min={2}
              max={7}
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              error={error && form.fullName.trim() && (!Number(form.age) || Number(form.age) < 2 || Number(form.age) > 7) ? error : undefined}
            />
            <SelectInput
              label="Class"
              value={form.classId}
              onChange={(e) => setForm({ ...form, classId: e.target.value })}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.name} ({c.ageGroup})
                </option>
              ))}
            </SelectInput>
          </div>
          <TextArea
            label="Home address"
            hint="Optional — you can fill this in later."
            placeholder="e.g. 24 Maple Lane, #04-12"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>
      </Modal>
    </div>
  )
}

function StudentDrawer({
  student,
  onClose,
  classes,
  guardians,
  attendance,
  logs,
  teacherName,
}: {
  student: Student | null
  onClose: () => void
  classes: ReturnType<typeof useAppStore>['classes']
  guardians: ReturnType<typeof useAppStore>['guardians']
  attendance: ReturnType<typeof useAppStore>['attendance']
  logs: ReturnType<typeof useAppStore>['logs']
  teacherName: (id: string) => string
}) {
  if (!student) {
    return (
      <Drawer open={false} onClose={onClose} title="">
        {null}
      </Drawer>
    )
  }
  const cls = classes.find((c) => c.id === student.classId)!
  const todayKey = toDateKey(new Date())
  const todayRecord = attendance.find(
    (r) => r.date === todayKey && r.classId === student.classId,
  )
  const todayStatus = todayRecord?.statuses[student.id]

  let presentDays = 0
  let totalDays = 0
  attendance.forEach((r) => {
    const st = r.statuses[student.id]
    if (st === 'present') {
      presentDays += 1
      totalDays += 1
    } else if (st === 'absent') {
      totalDays += 1
    }
  })
  const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : null

  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow={
        <>
          <ClassChip classRoom={cls} />
          <Badge tone="neutral">{student.studentId}</Badge>
        </>
      }
      title={student.fullName}
    >
      <div className="space-y-6">
        {/* Profile card */}
        <div className="relative overflow-hidden rounded-3xl border border-line bg-[linear-gradient(130deg,var(--color-sun-soft),var(--color-surface)_60%,var(--color-accent-soft))] p-5">
          <div className="paper-dots pointer-events-none absolute inset-0 opacity-40" />
          <div className="relative flex items-center gap-4">
            <Avatar
              name={student.fullName}
              tone={student.avatarTone}
              size="2xl"
              className="ring-4 ring-surface shadow-soft"
            />
            <div className="min-w-0">
              <p className="font-display text-2xl font-semibold leading-tight text-ink">
                {student.fullName}
              </p>
              <p className="mt-1 text-sm font-semibold text-ink-2">
                {student.age} years old · {cls.ageGroup}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone={todayStatus === 'absent' ? 'danger' : 'brand'}>
                  {todayStatus === 'absent' ? 'Absent today' : 'Present today'}
                </Badge>
                {student.allergies && <Badge tone="berry">⚠ {student.allergies}</Badge>}
              </div>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-line bg-surface-2/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-ink-3">
              <CalendarCheck2 className="size-3.5 text-brand" /> Attendance (last 12 days)
            </p>
            <p className="mt-1.5 font-display text-2xl font-semibold text-ink">
              {attendanceRate != null ? `${attendanceRate}%` : '—'}
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-surface-2/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-ink-3">
              <Star className="size-3.5 text-sun" /> Joined Little Sprouts
            </p>
            <p className="mt-1.5 font-display text-2xl font-semibold text-ink">{student.joinedOn}</p>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface-2/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-ink-3">
              <MapPin className="size-3.5 text-accent" /> Home address
            </p>
            <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink">{student.address}</p>
          </div>
          <div className="rounded-2xl border border-line bg-surface-2/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-ink-3">
              <Car className="size-3.5 text-sky" /> Approved pick-up plates
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {student.approvedPlates.length > 0 ? (
                student.approvedPlates.map((p) => (
                  <span
                    key={p}
                    className="rounded-lg border border-line bg-surface px-2 py-0.5 font-mono text-xs font-bold text-ink-2"
                  >
                    {p}
                  </span>
                ))
              ) : (
                <span className="text-sm text-ink-3">None recorded yet</span>
              )}
            </div>
          </div>
        </div>

        {/* Guardians */}
        <section>
          <h3 className="mb-2.5 font-display text-lg font-semibold text-ink">
            Guardians{' '}
            <span className="ml-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold text-ink-3">
              {guardians.length}
            </span>
          </h3>
          <div className="space-y-2.5">
            {guardians.length === 0 && (
              <p className="rounded-2xl border border-dashed border-line-strong/70 p-4 text-sm text-ink-3">
                No guardians linked yet.
              </p>
            )}
            {guardians.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl border border-line bg-surface-2/50 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={g.fullName} tone={g.relationship === 'Mother' ? 'rose' : g.relationship === 'Father' ? 'sky' : 'sand'} size="md" />
                    <div>
                      <p className="text-sm font-bold text-ink">{g.fullName}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-ink-3">
                        {g.relationship}
                        {g.primaryContact && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 text-ink-2">
                              <Star className="size-3 fill-sun text-sun" /> Primary contact
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <Badge tone={g.appAccess === 'connected' ? 'brand' : 'neutral'}>
                    {g.appAccess === 'connected' ? 'App connected' : 'Invite pending'}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-col gap-1.5 text-xs font-semibold text-ink-2 sm:flex-row sm:flex-wrap sm:gap-x-5">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="size-3.5 text-ink-3" /> {g.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="size-3.5 text-ink-3" /> {g.phone}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent logs */}
        <section>
          <h3 className="mb-2.5 font-display text-lg font-semibold text-ink">Recent daily logs</h3>
          {logs.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line-strong/70 p-4 text-sm text-ink-3">
              No daily logs for {student.fullName.split(' ')[0]} yet.
            </p>
          ) : (
            <div className="divide-y divide-line/70 rounded-2xl border border-line bg-surface-2/40 px-4">
              {logs.slice(0, 5).map((log) => {
                const meta = ACTIVITY_META[log.activity]
                const Icon = meta.icon
                return (
                  <div key={log.id} className="flex items-center gap-3 py-3">
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-xl',
                        meta.bubble,
                      )}
                    >
                      <Icon className="size-4" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-ink">
                        {logTitle(log)}
                        <span className="font-semibold text-ink-2"> · {describeLog(log)}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-ink-3">
                        {formatDayLabel(new Date(log.loggedAt))} · {formatTime(new Date(log.loggedAt))} ·{' '}
                        {teacherName(log.teacherId)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <p className="text-center text-[11px] font-semibold text-ink-3">
          Profile last updated {formatShortDate(new Date())} · Demo data
        </p>
      </div>
    </Drawer>
  )
}
