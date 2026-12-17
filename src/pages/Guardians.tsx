import { motion } from 'motion/react'
import { Check, Mail, Phone, Search, SearchX, Send, Star, UserCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Guardian } from '../data/types'
import { fadeUp, staggerContainer } from '../lib/motion'
import { cn } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { Button } from '../components/ui/Button'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  Panel,
  SegmentedControl,
} from '../components/ui/primitives'
import type { BadgeTone } from '../components/ui/primitives'

const REL_TONE: Record<Guardian['relationship'], BadgeTone> = {
  Father: 'sky',
  Mother: 'berry',
  Grandparent: 'sun',
  Guardian: 'mint',
}

type AccessFilter = 'all' | 'connected' | 'invite'

export function GuardiansPage() {
  const { guardians, students, setGuardianAccess } = useAppStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<AccessFilter>('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...guardians]
      .filter((g) => {
        if (filter !== 'all' && g.appAccess !== filter) return false
        if (!q) return true
        return (
          g.fullName.toLowerCase().includes(q) ||
          g.email.toLowerCase().includes(q) ||
          g.studentIds.some((id) =>
            (students.find((s) => s.id === id)?.fullName ?? '').toLowerCase().includes(q),
          )
        )
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName))
  }, [guardians, students, query, filter])

  const connectedCount = guardians.filter((g) => g.appAccess === 'connected').length

  const handleInvite = (g: Guardian) => {
    setGuardianAccess(g.id, 'connected')
    toast({
      title: 'App invite sent!',
      description: `${g.fullName} can now connect on the family app with ${g.email} (demo).`,
    })
  }

  const handleRevoke = (g: Guardian) => {
    setGuardianAccess(g.id, 'invite')
    toast({
      title: 'App access removed',
      description: `${g.fullName} will need a new invite to reconnect (demo).`,
      tone: 'info',
    })
  }

  const childrenNames = (g: Guardian) =>
    g.studentIds
      .map((id) => students.find((s) => s.id === id)?.fullName)
      .filter(Boolean) as string[]

  return (
    <div>
      <PageHeader
        eyebrow={
          <Badge tone="lav">
            <span aria-hidden="true">💛</span> Our community
          </Badge>
        }
        title="Guardians"
        description="Parents and caregivers connected to each child — and who can sign in to the family app."
        actions={
          <div className="rounded-2xl border border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink-2 shadow-sm">
            <span className="text-ink">{connectedCount}</span> of {guardians.length} connected to
            the app
          </div>
        }
      />

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-4">
        <motion.div variants={fadeUp}>
          <Panel className="p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search guardians or children…"
                  aria-label="Search guardians"
                  className="h-11 w-full rounded-2xl border border-line bg-surface-2/70 pl-10 pr-3.5 text-sm text-ink outline-none transition placeholder:text-ink-3 focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/15"
                />
              </div>
              <SegmentedControl<AccessFilter>
                layoutId="guardian-access-filter"
                value={filter}
                onChange={setFilter}
                size="sm"
                options={[
                  { value: 'all', label: 'Everyone', count: guardians.length },
                  { value: 'connected', label: 'App connected', count: connectedCount },
                  {
                    value: 'invite',
                    label: 'Invite pending',
                    count: guardians.length - connectedCount,
                  },
                ]}
              />
            </div>
          </Panel>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Panel className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                  Guardian directory
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-ink-3">
                  Showing {filtered.length} of {guardians.length} guardians
                </p>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={SearchX}
                  title="No guardians found"
                  description="Try another name, child, or clear the access filter."
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setQuery('')
                        setFilter('all')
                      }}
                    >
                      Clear filters
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[820px] text-left text-sm">
                    <thead>
                      <tr className="text-[10.5px] uppercase tracking-[0.11em] text-ink-3">
                        <th className="px-5 py-3 font-extrabold">Guardian</th>
                        <th className="px-4 py-3 font-extrabold">Children</th>
                        <th className="px-4 py-3 font-extrabold">Contact</th>
                        <th className="px-5 py-3 text-right font-extrabold">App access</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((g, idx) => (
                        <motion.tr
                          key={g.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(idx * 0.02, 0.25), duration: 0.28 }}
                          className="border-t border-line/60 transition-colors hover:bg-surface-2/50"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <Avatar
                                name={g.fullName}
                                tone={
                                  g.relationship === 'Mother'
                                    ? 'rose'
                                    : g.relationship === 'Father'
                                      ? 'sky'
                                      : 'sand'
                                }
                                size="md"
                              />
                              <div className="min-w-0">
                                <p className="flex items-center gap-1.5 truncate font-bold text-ink">
                                  {g.fullName}
                                  {g.primaryContact && (
                                    <Star className="size-3.5 shrink-0 fill-sun text-sun" />
                                  )}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  <Badge tone={REL_TONE[g.relationship]}>{g.relationship}</Badge>
                                  {g.primaryContact && (
                                    <span className="text-[11px] font-bold text-ink-3">
                                      Primary contact
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap gap-1.5">
                              {childrenNames(g).map((name) => (
                                <span
                                  key={name}
                                  className="rounded-full bg-surface-2 px-2.5 py-1 text-[11.5px] font-bold text-ink-2"
                                >
                                  {name}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="text-xs font-semibold text-ink-2">{g.email}</p>
                            <p className="mt-0.5 text-xs font-semibold text-ink-3">{g.phone}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-2">
                              {g.appAccess === 'connected' ? (
                                <>
                                  <Badge tone="brand">
                                    <Check className="size-3.5" strokeWidth={2.8} />
                                    Connected
                                  </Badge>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRevoke(g)}
                                  >
                                    Remove
                                  </Button>
                                </>
                              ) : (
                                <Button size="sm" onClick={() => handleInvite(g)}>
                                  <Send className="size-3.5" />
                                  Send invite
                                </Button>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-2.5 p-3.5 md:hidden">
                  {filtered.map((g) => (
                    <div
                      key={g.id}
                      className="rounded-2xl border border-line bg-surface-2/50 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar
                          name={g.fullName}
                          tone={g.relationship === 'Mother' ? 'rose' : g.relationship === 'Father' ? 'sky' : 'sand'}
                          size="md"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                            {g.fullName}
                            {g.primaryContact && (
                              <Star className="size-3.5 fill-sun text-sun" />
                            )}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-ink-3">
                            {g.relationship} · {childrenNames(g).join(', ')}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 space-y-1 text-xs font-semibold text-ink-2">
                        <p className="flex items-center gap-1.5">
                          <Mail className="size-3.5 text-ink-3" /> {g.email}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Phone className="size-3.5 text-ink-3" /> {g.phone}
                        </p>
                      </div>
                      <div className="mt-3">
                        {g.appAccess === 'connected' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-ink">
                            <UserCheck className="size-4" /> Connected to app
                          </span>
                        ) : (
                          <Button size="sm" onClick={() => handleInvite(g)} className={cn('w-full')}>
                            <Send className="size-3.5" /> Send app invite
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Panel>
        </motion.div>
      </motion.div>
    </div>
  )
}
