import { motion } from 'motion/react'
import {
  BookOpenCheck,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Clock,
  Plus,
  Users,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { useSearchParams } from 'react-router-dom'
import type { LessonPlan } from '../data/types'
import { fadeUp, staggerContainer } from '../lib/motion'
import {
  cn,
  formatLessonTime,
  formatLongDate,
  formatShortDate,
  parseDateKey,
  relativeDayLabel,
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

type PlanTab = 'upcoming' | 'all' | 'past'

export function LessonPlansPage() {
  const { lessonPlans, classes, teachers, students, addLessonPlan } = useAppStore()
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState<PlanTab>('upcoming')
  const [classFilter, setClassFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)

  const todayKey = toDateKey(new Date())
  const selectedId = searchParams.get('plan')
  const selected = lessonPlans.find((p) => p.id === selectedId) ?? null

  const openPlan = (id: string) => {
    const next = new URLSearchParams(searchParams)
    next.set('plan', id)
    setSearchParams(next)
  }
  const closeDrawer = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('plan')
    setSearchParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    return lessonPlans
      .filter((p) => {
        if (tab === 'upcoming' && p.date < todayKey) return false
        if (tab === 'past' && p.date >= todayKey) return false
        if (classFilter !== 'all' && !p.classIds.includes(classFilter)) return false
        return true
      })
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
  }, [lessonPlans, tab, classFilter, todayKey])

  const grouped = useMemo(() => {
    const map = new Map<string, LessonPlan[]>()
    filtered.forEach((plan) => {
      const list = map.get(plan.date)
      if (list) list.push(plan)
      else map.set(plan.date, [plan])
    })
    return Array.from(map.entries())
  }, [filtered])

  const teacherFor = (id: string) => teachers.find((t) => t.id === id)

  return (
    <div>
      <PageHeader
        eyebrow={
          <Badge tone="coral">
            <span aria-hidden="true">📚</span> Daily operations
          </Badge>
        }
        title="Lesson Plans"
        description="Thoughtfully planned learning moments — organised by day, class and teacher."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="size-4.5" strokeWidth={2.6} />
            New plan
          </Button>
        }
      />

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-4">
        <motion.div variants={fadeUp}>
          <Panel className="p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-1.5">
                <span className="block text-[13px] font-bold text-ink">Show</span>
                <SegmentedControl<PlanTab>
                  layoutId="plans-tab"
                  value={tab}
                  onChange={setTab}
                  size="sm"
                  options={[
                    { value: 'upcoming', label: 'Upcoming' },
                    { value: 'all', label: 'All plans', count: lessonPlans.length },
                    { value: 'past', label: 'Past' },
                  ]}
                />
              </div>
              <SelectInput
                label="Class"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                containerClassName="w-full sm:w-56"
              >
                <option value="all">All classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </SelectInput>
            </div>
          </Panel>
        </motion.div>

        {grouped.length === 0 ? (
          <motion.div variants={fadeUp}>
            <EmptyState
              icon={BookOpenCheck}
              title="No lesson plans here yet"
              description="Try switching the tab or create a new plan for your class."
              action={
                <Button onClick={() => setModalOpen(true)}>
                  <Plus className="size-4" /> New plan
                </Button>
              }
            />
          </motion.div>
        ) : (
          grouped.map(([dateKey, plans]) => {
            const date = parseDateKey(dateKey)
            return (
              <motion.div key={dateKey} variants={fadeUp}>
                <div className="mb-2.5 flex items-center gap-2.5 px-1">
                  <span
                    className={cn(
                      'flex size-9 flex-col items-center justify-center rounded-xl text-[10px] font-extrabold uppercase leading-none',
                      dateKey === todayKey
                        ? 'bg-brand text-on-brand'
                        : 'bg-surface-2 text-ink-3',
                    )}
                  >
                    <span className="text-sm font-extrabold normal-case leading-none">
                      {format(date, 'd')}
                    </span>
                    <span>{format(date, 'MMM')}</span>
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold leading-tight tracking-[-0.01em] text-ink">
                      {relativeDayLabel(date)}
                    </h2>
                    <p className="text-xs font-semibold text-ink-3">{formatLongDate(date)}</p>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {plans.map((plan, idx) => {
                    const teacher = teacherFor(plan.teacherId)
                    return (
                      <motion.button
                        key={plan.id}
                        type="button"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx * 0.04, 0.2), duration: 0.3 }}
                        whileHover={{ y: -2 }}
                        onClick={() => openPlan(plan.id)}
                        className="group flex w-full cursor-pointer items-center gap-4 rounded-3xl border border-line bg-surface p-4 text-left shadow-card transition-colors hover:border-line-strong sm:p-5"
                      >
                        <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-ink sm:flex">
                          <BookOpenCheck className="size-5" strokeWidth={2.2} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-semibold leading-tight tracking-[-0.01em] text-ink">
                              {plan.subject}
                            </h3>
                            {plan.date < todayKey && <Badge tone="neutral">Completed</Badge>}
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold text-ink-3">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="size-3.5" />
                              {formatLessonTime(plan.time)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Users className="size-3.5" />
                              {plan.numberOfChildren} children · age {plan.ageOfChildren}
                            </span>
                            {teacher && (
                              <span className="inline-flex items-center gap-1.5 text-ink-2">
                                <Avatar name={teacher.name} tone={teacher.avatarTone} size="xs" />
                                {teacher.name}
                              </span>
                            )}
                          </div>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {plan.classIds.map((id) => {
                              const c = classes.find((x) => x.id === id)
                              return c ? <ClassChip key={id} classRoom={c} /> : null
                            })}
                          </div>
                        </div>
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-ink-3 transition group-hover:bg-brand-soft group-hover:text-brand-ink">
                          <ChevronRight className="size-4" />
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              </motion.div>
            )
          })
        )}
      </motion.div>

      <PlanDrawer
        plan={selected}
        onClose={closeDrawer}
        classes={classes}
        teachers={teachers}
      />

      <NewPlanModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={(plan) => {
          addLessonPlan(plan)
          toast({
            title: 'Lesson plan created!',
            description: `${plan.subject} has been added to the planner.`,
          })
          setModalOpen(false)
        }}
        classes={classes}
        teachers={teachers}
        students={students}
      />
    </div>
  )
}

function PlanDrawer({
  plan,
  onClose,
  classes,
  teachers,
}: {
  plan: LessonPlan | null
  onClose: () => void
  classes: ReturnType<typeof useAppStore>['classes']
  teachers: ReturnType<typeof useAppStore>['teachers']
}) {
  if (!plan) {
    return (
      <Drawer open={false} onClose={onClose} title="">
        {null}
      </Drawer>
    )
  }
  const date = parseDateKey(plan.date)
  const teacher = teachers.find((t) => t.id === plan.teacherId)
  const sections: Array<{ title: string; body?: string }> = [
    { title: 'Content standard', body: plan.contentStandard },
    { title: 'Learning standard', body: plan.learningStandard },
    { title: 'Learning outcomes', body: plan.learningOutcomes },
    { title: 'Activity of lesson', body: plan.activityOfLesson },
    { title: 'Materials', body: plan.materials },
    { title: 'Notes', body: plan.notes },
  ].filter((s) => s.body)

  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow={
        <>
          <Badge tone="coral">
            <CalendarDays className="size-3.5" />
            {relativeDayLabel(date)} · {format(date, 'd MMM yyyy')}
          </Badge>
          <Badge tone="neutral">
            <Clock className="size-3.5" />
            {formatLessonTime(plan.time)}
          </Badge>
        </>
      }
      title={plan.subject}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-1.5">
          {plan.classIds.map((id) => {
            const c = classes.find((x) => x.id === id)
            return c ? <ClassChip key={id} classRoom={c} /> : null
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-line bg-surface-2/50 p-3.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink-3">Teacher</p>
            {teacher && (
              <div className="mt-2 flex items-center gap-2">
                <Avatar name={teacher.name} tone={teacher.avatarTone} size="sm" />
                <p className="text-xs font-bold leading-tight text-ink">{teacher.name}</p>
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-line bg-surface-2/50 p-3.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink-3">Children</p>
            <p className="mt-1.5 font-display text-2xl font-semibold leading-none text-ink">
              {plan.numberOfChildren}
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-surface-2/50 p-3.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink-3">Age group</p>
            <p className="mt-1.5 font-display text-2xl font-semibold leading-none text-ink">
              {plan.ageOfChildren} yrs
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-surface-2/50 p-3.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink-3">Work results</p>
            <p className="mt-1.5 text-xs font-bold leading-snug text-ink">
              {plan.workResults && plan.workResults.length > 0
                ? plan.workResults.join(', ')
                : '—'}
            </p>
          </div>
        </div>

        {sections.map((section) => (
          <section key={section.title}>
            <h3 className="mb-1.5 flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-[0.08em] text-ink-3">
              <span className="size-1.5 rounded-full bg-accent" />
              {section.title}
            </h3>
            <p className="rounded-2xl border border-line bg-surface-2/50 p-4 text-sm leading-relaxed text-ink">
              {section.body}
            </p>
          </section>
        ))}

        <p className="text-center text-[11px] font-semibold text-ink-3">
          Planned on {formatShortDate(date)} · Demo lesson plan
        </p>
      </div>
    </Drawer>
  )
}

function NewPlanModal({
  open,
  onClose,
  onSave,
  classes,
  teachers,
  students,
}: {
  open: boolean
  onClose: () => void
  onSave: (plan: Omit<LessonPlan, 'id'>) => void
  classes: ReturnType<typeof useAppStore>['classes']
  teachers: ReturnType<typeof useAppStore>['teachers']
  students: ReturnType<typeof useAppStore>['students']
}) {
  const [subject, setSubject] = useState('')
  const [date, setDate] = useState(toDateKey(new Date()))
  const [time, setTime] = useState('09:30')
  const [classId, setClassId] = useState('c1')
  const [teacherId, setTeacherId] = useState('t1')
  const [error, setError] = useState('')
  const [showMore, setShowMore] = useState(false)
  const [outcomes, setOutcomes] = useState('')
  const [activity, setActivity] = useState('')
  const [materials, setMaterials] = useState('')
  const [notes, setNotes] = useState('')

  const cls = classes.find((c) => c.id === classId)!
  const classSize = students.filter((s) => s.classId === classId).length

  const reset = () => {
    setSubject('')
    setDate(toDateKey(new Date()))
    setTime('09:30')
    setClassId('c1')
    setTeacherId('t1')
    setError('')
    setShowMore(false)
    setOutcomes('')
    setActivity('')
    setMaterials('')
    setNotes('')
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        onClose()
        reset()
      }}
      eyebrow={<Badge tone="coral">Lesson planner</Badge>}
      title="Plan a new lesson"
      description="Sketch out the essentials — you can refine standards, materials and notes later."
      width="max-w-xl"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => {
              onClose()
              reset()
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (!subject.trim()) {
                setError('Give the lesson a subject first.')
                return
              }
              onSave({
                date,
                time,
                subject: subject.trim(),
                classIds: [classId],
                teacherId,
                numberOfChildren: classSize,
                ageOfChildren: cls.ageOfChildren,
                learningOutcomes: outcomes.trim() || undefined,
                activityOfLesson: activity.trim() || undefined,
                materials: materials.trim() || undefined,
                notes: notes.trim() || undefined,
                workResults: [],
              })
              reset()
            }}
          >
            <Plus className="size-4" strokeWidth={2.6} />
            Add lesson plan
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <TextInput
          label="Subject"
          placeholder="e.g. Mini Scientists: Leaf Printing"
          value={subject}
          onChange={(e) => {
            setSubject(e.target.value)
            if (error) setError('')
          }}
          error={error || undefined}
          autoFocus
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInput
            label="Date"
            type="date"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
          <TextInput
            label="Start time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
          <SelectInput
            label="Class"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.name} ({c.ageGroup})
              </option>
            ))}
          </SelectInput>
          <SelectInput
            label="Teacher"
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
          >
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </SelectInput>
        </div>
        <p className="rounded-2xl bg-surface-2 px-3.5 py-2.5 text-xs font-semibold text-ink-2">
          <span className="font-bold text-ink">{classSize}</span> children in {cls.name} · age{' '}
          {cls.ageOfChildren}
        </p>

        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-line bg-surface-2/50 px-3.5 py-2.5 text-xs font-extrabold text-ink-2 transition hover:bg-surface-2"
        >
          <span>{showMore ? 'Hide details' : 'Add standards, activity & materials (optional)'}</span>
          <ChevronDown className={cn('size-4 transition-transform', showMore && 'rotate-180')} />
        </button>

        {showMore && (
          <div className="space-y-4">
            <TextInput
              label="Learning outcomes"
              placeholder="What will children be able to do?"
              value={outcomes}
              onChange={(e) => setOutcomes(e.target.value)}
            />
            <TextArea
              label="Activity of lesson"
              rows={2}
              placeholder="How will the lesson run?"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
            />
            <TextInput
              label="Materials"
              placeholder="e.g. Paint, paper, aprons"
              value={materials}
              onChange={(e) => setMaterials(e.target.value)}
            />
            <TextArea
              label="Notes"
              rows={2}
              placeholder="Anything to remember?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        )}
      </div>
    </Modal>
  )
}
