import { motion } from 'motion/react'
import { CheckCircle2, Plus, Send } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Announcement } from '../data/types'
import { fadeUp, staggerContainer } from '../lib/motion'
import { timeAgo } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { Button } from '../components/ui/Button'
import { ClassChip } from '../components/ui/ClassChip'
import { SelectInput, TextArea, TextInput } from '../components/ui/Field'
import { Modal } from '../components/ui/Overlays'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  SegmentedControl,
} from '../components/ui/primitives'

type AnnKind = Announcement['kind']

export function AnnouncementsPage() {
  const { announcements, classes, students, publishAnnouncement, addAnnouncement } =
    useAppStore()
  const { toast } = useToast()
  const [kind, setKind] = useState<AnnKind>('class')
  const [modalOpen, setModalOpen] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    kind: 'class' as AnnKind,
    classId: 'c1',
    studentId: 's1',
    title: '',
    description: '',
  })

  const classNotices = announcements.filter((a) => a.kind === 'class')
  const studentNotices = announcements.filter((a) => a.kind === 'student')
  const visible = useMemo(
    () =>
      announcements
        .filter((a) => a.kind === kind)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [announcements, kind],
  )

  const targetLabel = (ann: Announcement) =>
    ann.kind === 'class'
      ? (classes.find((c) => c.id === ann.classId)?.name ?? 'Class')
      : (students.find((s) => s.id === ann.studentId)?.fullName ?? 'Student')

  const openCompose = () => {
    setForm({
      kind,
      classId: 'c1',
      studentId: 's1',
      title: '',
      description: '',
    })
    setError('')
    setModalOpen(true)
  }

  const handlePublish = (ann: Announcement) => {
    publishAnnouncement(ann.id)
    toast({
      title: 'Notification sent!',
      description: `Families of ${targetLabel(ann)} have been notified in the app (demo).`,
    })
  }

  const handleCreate = () => {
    if (!form.title.trim() || !form.description.trim()) {
      setError('Add a short title and a friendly message.')
      return
    }
    addAnnouncement({
      kind: form.kind,
      title: form.title.trim(),
      description: form.description.trim(),
      classId: form.kind === 'class' ? form.classId : undefined,
      studentId: form.kind === 'student' ? form.studentId : undefined,
    })
    toast({
      title: 'Draft saved!',
      description: 'Your notice is ready — press “Send notification” when you want to share it.',
    })
    setModalOpen(false)
    setKind(form.kind)
  }

  return (
    <div>
      <PageHeader
        eyebrow={
          <Badge tone="berry">
            <span aria-hidden="true">📣</span> Communication
          </Badge>
        }
        title="Announcements"
        description="Share happy news, reminders and updates with whole classes or individual families."
        actions={
          <Button onClick={openCompose}>
            <Plus className="size-4.5" strokeWidth={2.6} />
            New announcement
          </Button>
        }
      />

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-4">
        <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl<AnnKind>
            layoutId="ann-kind"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'class', label: '🏫 Class notices', count: classNotices.length },
              { value: 'student', label: '🧒 Student notices', count: studentNotices.length },
            ]}
          />
          <p className="text-xs font-semibold text-ink-3">
            {visible.filter((a) => !a.publishedAt).length} draft
            {visible.filter((a) => !a.publishedAt).length === 1 ? '' : 's'} ·{' '}
            {visible.filter((a) => a.publishedAt).length} sent
          </p>
        </motion.div>

        {visible.length === 0 ? (
          <motion.div variants={fadeUp}>
            <EmptyState
              icon={Send}
              title="No notices yet"
              description="Write your first announcement to keep families in the loop."
              action={
                <Button onClick={openCompose}>
                  <Plus className="size-4" /> New announcement
                </Button>
              }
            />
          </motion.div>
        ) : (
          <motion.div variants={fadeUp} className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {visible.map((ann) => {
              const cls = ann.classId ? classes.find((c) => c.id === ann.classId) : undefined
              const student = ann.studentId
                ? students.find((s) => s.id === ann.studentId)
                : undefined
              const published = Boolean(ann.publishedAt)
              return (
                <motion.article
                  key={ann.id}
                  layout
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="flex flex-col rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      {cls ? (
                        <ClassChip classRoom={cls} />
                      ) : student ? (
                        <span className="inline-flex items-center gap-2 rounded-full bg-surface-2 py-1 pl-1 pr-2.5 text-[11.5px] font-bold text-ink">
                          <Avatar name={student.fullName} tone={student.avatarTone} size="xs" />
                          {student.fullName}
                        </span>
                      ) : null}
                    </div>
                    <Badge tone={published ? 'brand' : 'sun'}>
                      {published ? (
                        <>
                          <CheckCircle2 className="size-3.5" /> Published
                        </>
                      ) : (
                        'Draft'
                      )}
                    </Badge>
                  </div>

                  <h2 className="mt-4 font-display text-[1.3rem] font-semibold leading-snug tracking-[-0.01em] text-ink">
                    {ann.title}
                  </h2>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-2">
                    {ann.description}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="text-xs font-semibold text-ink-3">
                      Created {timeAgo(ann.createdAt)}
                    </span>
                    {published ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-ink">
                        <CheckCircle2 className="size-4" />
                        Sent {timeAgo(ann.publishedAt!)}
                      </span>
                    ) : (
                      <Button size="sm" onClick={() => handlePublish(ann)}>
                        <Send className="size-3.5" />
                        Send notification
                      </Button>
                    )}
                  </div>
                </motion.article>
              )
            })}
          </motion.div>
        )}
      </motion.div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow={<Badge tone="berry">New notice</Badge>}
        title="Share something lovely"
        description="Write a short notice for a class or a single family. It starts as a draft until you send it."
        width="max-w-xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Save draft</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectInput
              label="Notice type"
              value={form.kind}
              onChange={(e) =>
                setForm({ ...form, kind: e.target.value as AnnKind })
              }
            >
              <option value="class">Class notice</option>
              <option value="student">Student notice</option>
            </SelectInput>
            {form.kind === 'class' ? (
              <SelectInput
                label="Send to class"
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </SelectInput>
            ) : (
              <SelectInput
                label="About student"
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName}
                  </option>
                ))}
              </SelectInput>
            )}
          </div>
          <TextInput
            label="Title"
            placeholder="e.g. Sunflower Class Picnic Day"
            value={form.title}
            onChange={(e) => {
              setForm({ ...form, title: e.target.value })
              if (error) setError('')
            }}
            error={error && !form.title.trim() ? error : undefined}
          />
          <TextArea
            label="Message"
            placeholder="Write a warm, clear note for families…"
            value={form.description}
            onChange={(e) => {
              setForm({ ...form, description: e.target.value })
              if (error) setError('')
            }}
            error={error && form.title.trim() && !form.description.trim() ? error : undefined}
            rows={4}
          />
        </div>
      </Modal>
    </div>
  )
}
