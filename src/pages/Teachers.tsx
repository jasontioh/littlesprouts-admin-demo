import { motion } from 'motion/react'
import { Check, Mail, Phone, UserPlus } from 'lucide-react'
import { SparkleDoodle } from '../components/decor/Doodles'
import { Button } from '../components/ui/Button'
import { ClassChip } from '../components/ui/ClassChip'
import {
  Avatar,
  Badge,
  PageHeader,
} from '../components/ui/primitives'
import { fadeUp, staggerContainer } from '../lib/motion'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'

export function TeachersPage() {
  const { teachers, classes, students, setTeacherAccess } = useAppStore()
  const { toast } = useToast()

  const toggleAccess = (id: string, name: string, current: boolean) => {
    setTeacherAccess(id, !current)
    if (current) {
      toast({
        title: 'App access disconnected',
        description: `${name} can no longer sign in to the family app (demo).`,
        tone: 'info',
      })
    } else {
      toast({
        title: 'Invitation sent!',
        description: `${name} will receive an invite to connect on the app (demo).`,
      })
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow={
          <Badge tone="sky">
            <span aria-hidden="true">🧑‍🏫</span> Our community
          </Badge>
        }
        title="Teachers"
        description="The wonderful grown-ups who guide, teach and care for our little sprouts every day."
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
      >
        {teachers.map((teacher) => {
          const teacherClasses = classes.filter((c) => teacher.classIds.includes(c.id))
          const studentCount = students.filter((s) =>
            teacher.classIds.includes(s.classId),
          ).length
          return (
            <motion.article
              key={teacher.id}
              variants={fadeUp}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface p-5 shadow-card"
            >
              <SparkleDoodle className="pointer-events-none absolute right-5 top-5 size-4 text-sun/70" />
              <div className="flex items-start gap-3.5">
                <Avatar name={teacher.name} tone={teacher.avatarTone} size="xl" />
                <div className="min-w-0 flex-1 pr-6">
                  <h2 className="font-display text-xl font-semibold leading-tight tracking-[-0.01em] text-ink">
                    {teacher.name}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge tone="neutral">{teacher.role}</Badge>
                    {studentCount > 0 && (
                      <Badge tone="sun">{studentCount} children</Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs font-semibold text-ink-2">
                <p className="flex items-center gap-2">
                  <Mail className="size-3.5 shrink-0 text-ink-3" />
                  <span className="truncate">{teacher.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="size-3.5 shrink-0 text-ink-3" />
                  {teacher.phone}
                </p>
              </div>

              {teacherClasses.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {teacherClasses.map((c) => (
                    <ClassChip key={c.id} classRoom={c} />
                  ))}
                </div>
              )}

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
                {teacher.appAccess ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-ink">
                      <span className="flex size-5 items-center justify-center rounded-full bg-brand-soft">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      App connected
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleAccess(teacher.id, teacher.name, true)}
                    >
                      Disconnect
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-bold text-ink-3">Not on the app yet</span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => toggleAccess(teacher.id, teacher.name, false)}
                    >
                      <UserPlus className="size-3.5" />
                      Invite to app
                    </Button>
                  </>
                )}
              </div>
            </motion.article>
          )
        })}
      </motion.div>
    </div>
  )
}
