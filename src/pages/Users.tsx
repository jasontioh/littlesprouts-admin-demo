import { motion } from 'motion/react'
import { MailPlus, ShieldCheck, Sparkles, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { fadeUp, staggerContainer } from '../lib/motion'
import { timeAgo } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { Button } from '../components/ui/Button'
import { SelectInput, TextInput } from '../components/ui/Field'
import { Modal } from '../components/ui/Overlays'
import {
  Avatar,
  Badge,
  PageHeader,
  Panel,
} from '../components/ui/primitives'

export function UsersPage() {
  const { users, teachers, addUser } = useAppStore()
  const { toast } = useToast()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', role: 'Teacher' })
  const [error, setError] = useState('')

  const linkedProfile = (linkedTo?: string) => {
    if (!linkedTo) return '—'
    const teacher = teachers.find((t) => t.id === linkedTo)
    if (teacher) return teacher.name
    return 'Admin account'
  }

  const handleInvite = () => {
    const name = form.name.trim()
    const email = form.email.trim()
    if (!name || !email.includes('@')) {
      setError('Enter a name and a valid email address.')
      return
    }
    addUser({ name, email, role: form.role })
    toast({
      title: 'Invitation sent!',
      description: `${name} will get an email at ${email} to set up their account (demo).`,
    })
    setModalOpen(false)
    setForm({ name: '', email: '', role: 'Teacher' })
    setError('')
  }

  return (
    <div>
      <PageHeader
        eyebrow={
          <Badge tone="neutral">
            <ShieldCheck className="size-3.5" /> Workspace
          </Badge>
        }
        title="Users & Access"
        description="Manage who can sign in to the admin dashboard, and how teachers and guardians connect to the family app."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <UserPlus className="size-4.5" strokeWidth={2.6} />
            Invite user
          </Button>
        }
      />

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-5">
        <motion.div variants={fadeUp}>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-[linear-gradient(120deg,var(--color-brand-soft),var(--color-surface)_55%,var(--color-sun-soft))] p-5 shadow-card sm:p-6">
            <div className="paper-dots pointer-events-none absolute inset-0 opacity-35" />
            <div className="relative flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-surface text-ink shadow-soft">
                <Sparkles className="size-5 text-brand" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                  How app access connects
                </h2>
                <ol className="mt-2 grid gap-2 text-sm text-ink-2 sm:grid-cols-3 sm:gap-4">
                  <li className="flex gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-extrabold text-ink shadow-sm">
                      1
                    </span>
                    Register the teacher or guardian’s email as a user here.
                  </li>
                  <li className="flex gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-extrabold text-ink shadow-sm">
                      2
                    </span>
                    Match them to their teacher or guardian profile.
                  </li>
                  <li className="flex gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-extrabold text-ink shadow-sm">
                      3
                    </span>
                    They sign in on the mobile app to see their child’s day.
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Panel className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                  Dashboard users
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-ink-3">
                  {users.length} accounts · {users.filter((u) => u.status === 'invited').length}{' '}
                  pending invitation
                </p>
              </div>
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="text-[10.5px] uppercase tracking-[0.11em] text-ink-3">
                    <th className="px-5 py-3 font-extrabold">User</th>
                    <th className="px-4 py-3 font-extrabold">Role</th>
                    <th className="px-4 py-3 font-extrabold">Linked profile</th>
                    <th className="px-4 py-3 font-extrabold">Status</th>
                    <th className="px-5 py-3 text-right font-extrabold">Last active</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, idx) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.03, 0.2), duration: 0.28 }}
                      className="border-t border-line/60 transition-colors hover:bg-surface-2/50"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} tone={u.avatarTone} size="md" />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-ink">{u.name}</p>
                            <p className="truncate text-xs font-semibold text-ink-3">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone="neutral">{u.role}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] font-semibold text-ink-2">
                        {linkedProfile(u.linkedTo)}
                      </td>
                      <td className="px-4 py-3.5">
                        {u.status === 'active' ? (
                          <Badge tone="brand">Active</Badge>
                        ) : (
                          <Badge tone="sun">Invited</Badge>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs font-semibold text-ink-3">
                        {u.lastActive ? timeAgo(u.lastActive) : '—'}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-2.5 p-3.5 md:hidden">
              {users.map((u) => (
                <div key={u.id} className="rounded-2xl border border-line bg-surface-2/50 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} tone={u.avatarTone} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">{u.name}</p>
                      <p className="truncate text-xs font-semibold text-ink-3">{u.email}</p>
                    </div>
                    {u.status === 'active' ? (
                      <Badge tone="brand">Active</Badge>
                    ) : (
                      <Badge tone="sun">Invited</Badge>
                    )}
                  </div>
                  <p className="mt-2.5 text-xs font-semibold text-ink-2">
                    {u.role} · {linkedProfile(u.linkedTo)}
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </motion.div>
      </motion.div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow={<Badge tone="brand">New account</Badge>}
        title="Invite a team member"
        description="They’ll receive an email invitation to join the Little Sprouts dashboard (demo)."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleInvite}>
              <MailPlus className="size-4" />
              Send invitation
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextInput
            label="Full name"
            placeholder="e.g. Grace Lim"
            value={form.name}
            onChange={(e) => {
              setForm({ ...form, name: e.target.value })
              if (error) setError('')
            }}
            autoFocus
          />
          <TextInput
            label="Email address"
            type="email"
            placeholder="name@littlesprouts.example"
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value })
              if (error) setError('')
            }}
            error={error || undefined}
          />
          <SelectInput
            label="Role"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option>Teacher</option>
            <option>Front Office</option>
            <option>Administrator</option>
          </SelectInput>
        </div>
      </Modal>
    </div>
  )
}
