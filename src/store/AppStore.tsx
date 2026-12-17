import { format, setHours, setMinutes, startOfDay } from 'date-fns'
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  seedAnnouncements,
  seedAttendance,
  seedClasses,
  seedGuardians,
  seedLessonPlans,
  seedLogs,
  seedStudents,
  seedTeachers,
  seedUsers,
  TODAY_KEY,
} from '../data/seed'
import type {
  AdminUser,
  Announcement,
  AttendanceRecord,
  ClassRoom,
  DailyLog,
  Guardian,
  LessonPlan,
  Student,
  Teacher,
} from '../data/types'
import { toneForIndex } from '../lib/tones'
import { toDateKey } from '../lib/utils'

interface NewLogInput {
  activity: DailyLog['activity']
  studentIds: string[]
  teacherId: string
  loggedAt?: string
  note?: string
  mealType?: string
  sleepStart?: string
  sleepEnd?: string
  temperature?: number
  healthy?: boolean
  symptoms?: string
  medicine?: string
  category?: DailyLog['category']
  media?: string[]
}

interface NewStudentInput {
  fullName: string
  age: number
  classId: string
  address?: string
}

interface NewAnnouncementInput {
  kind: Announcement['kind']
  title: string
  description: string
  classId?: string
  studentId?: string
}

interface NewLessonPlanInput extends Omit<LessonPlan, 'id'> {}

interface AppStoreValue {
  classes: ClassRoom[]
  teachers: Teacher[]
  students: Student[]
  guardians: Guardian[]
  logs: DailyLog[]
  attendance: AttendanceRecord[]
  lessonPlans: LessonPlan[]
  announcements: Announcement[]
  users: AdminUser[]
  addLog: (input: NewLogInput) => void
  addStudent: (input: NewStudentInput) => Student
  setAttendanceStatus: (
    date: string,
    classId: string,
    studentId: string,
    status: 'present' | 'absent',
  ) => void
  ensureAttendance: (date: string, classId: string) => void
  setGuardianAccess: (guardianId: string, access: Guardian['appAccess']) => void
  publishAnnouncement: (id: string) => void
  addAnnouncement: (input: NewAnnouncementInput) => void
  addLessonPlan: (input: NewLessonPlanInput) => void
  setTeacherAccess: (teacherId: string, access: boolean) => void
  addUser: (input: { name: string; email: string; role: string }) => void
}

const AppStoreContext = createContext<AppStoreValue | null>(null)

let seq = 0
const nextId = (prefix: string) => `${prefix}-new-${Date.now()}-${seq++}`

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [teachers, setTeachers] = useState<Teacher[]>(seedTeachers)
  const [students, setStudents] = useState<Student[]>(seedStudents)
  const [guardians, setGuardians] = useState<Guardian[]>(seedGuardians)
  const [logs, setLogs] = useState<DailyLog[]>(seedLogs)
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(seedAttendance)
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>(seedLessonPlans)
  const [announcements, setAnnouncements] = useState<Announcement[]>(seedAnnouncements)
  const [users, setUsers] = useState<AdminUser[]>(seedUsers)

  const addLog = useCallback((input: NewLogInput) => {
    const log: DailyLog = {
      id: nextId('l'),
      loggedAt: input.loggedAt ?? new Date().toISOString(),
      ...input,
    }
    setLogs((list) =>
      [log, ...list].sort(
        (a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime(),
      ),
    )
  }, [])

  const addStudent = useCallback((input: NewStudentInput) => {
    let created: Student | null = null
    setStudents((list) => {
      const student: Student = {
        id: nextId('s'),
        fullName: input.fullName,
        studentId: `LS-26-${String(101 + list.length)}`,
        age: input.age,
        classId: input.classId,
        address: input.address?.trim() || 'Address to be confirmed',
        approvedPlates: [],
        avatarTone: toneForIndex(list.length * 3 + 1),
        joinedOn: format(new Date(), 'd MMM yyyy'),
      }
      created = student
      return [...list, student]
    })
    // setState updater runs synchronously in React 19 for this flow, but guard anyway.
    return (
      created ?? {
        id: nextId('s'),
        fullName: input.fullName,
        studentId: `LS-26-${String(101 + students.length)}`,
        age: input.age,
        classId: input.classId,
        address: input.address?.trim() || 'Address to be confirmed',
        approvedPlates: [],
        avatarTone: toneForIndex(students.length * 3 + 1),
        joinedOn: format(new Date(), 'd MMM yyyy'),
      }
    )
  }, [students.length])

  const ensureAttendance = useCallback((date: string, classId: string) => {
    setAttendance((list) => {
      if (list.some((r) => r.date === date && r.classId === classId)) return list
      const cls = seedClasses.find((c) => c.id === classId)
      if (!cls) return list
      return [
        ...list,
        {
          id: `${classId}-${date}`,
          date,
          classId,
          teacherId: cls.teacherId,
          statuses: {},
        },
      ]
    })
  }, [])

  const setAttendanceStatus = useCallback<AppStoreValue['setAttendanceStatus']>(
    (date, classId, studentId, status) => {
      setAttendance((list) => {
        const existing = list.find((r) => r.date === date && r.classId === classId)
        if (existing) {
          return list.map((r) =>
            r.id === existing.id
              ? { ...r, statuses: { ...r.statuses, [studentId]: status } }
              : r,
          )
        }
        const cls = seedClasses.find((c) => c.id === classId)
        if (!cls) return list
        // Initialize any missing children in this class as present.
        const base: Record<string, 'present' | 'absent'> = {}
        seedStudents
          .filter((s) => s.classId === classId)
          .forEach((s) => {
            base[s.id] = 'present'
          })
        base[studentId] = status
        return [
          ...list,
          {
            id: `${classId}-${date}`,
            date,
            classId,
            teacherId: cls.teacherId,
            statuses: base,
          },
        ]
      })
    },
    [],
  )

  const setGuardianAccess = useCallback((guardianId: string, access: Guardian['appAccess']) => {
    setGuardians((list) =>
      list.map((g) => (g.id === guardianId ? { ...g, appAccess: access } : g)),
    )
  }, [])

  const publishAnnouncement = useCallback((id: string) => {
    setAnnouncements((list) =>
      list.map((a) => (a.id === id ? { ...a, publishedAt: new Date().toISOString() } : a)),
    )
  }, [])

  const addAnnouncement = useCallback((input: NewAnnouncementInput) => {
    const ann: Announcement = {
      id: nextId('a'),
      ...input,
      publishedAt: null,
      createdAt: new Date().toISOString(),
    }
    setAnnouncements((list) => [ann, ...list])
  }, [])

  const addLessonPlan = useCallback((input: NewLessonPlanInput) => {
    const plan: LessonPlan = { id: nextId('lp'), ...input }
    setLessonPlans((list) => [plan, ...list])
  }, [])

  const setTeacherAccess = useCallback((teacherId: string, access: boolean) => {
    setTeachers((list) =>
      list.map((t) => (t.id === teacherId ? { ...t, appAccess: access } : t)),
    )
  }, [])

  const addUser = useCallback((input: { name: string; email: string; role: string }) => {
    const user: AdminUser = {
      id: nextId('u'),
      name: input.name,
      email: input.email,
      role: input.role,
      linkedTo: 'Admin',
      status: 'invited',
      lastActive: null,
      avatarTone: toneForIndex(input.name.length + 2),
    }
    setUsers((list) => [...list, user])
  }, [])

  const value = useMemo<AppStoreValue>(
    () => ({
      classes: seedClasses,
      teachers,
      students,
      guardians,
      logs,
      attendance,
      lessonPlans,
      announcements,
      users,
      addLog,
      addStudent,
      setAttendanceStatus,
      ensureAttendance,
      setGuardianAccess,
      publishAnnouncement,
      addAnnouncement,
      addLessonPlan,
      setTeacherAccess,
      addUser,
    }),
    [
      teachers,
      students,
      guardians,
      logs,
      attendance,
      lessonPlans,
      announcements,
      users,
      addLog,
      addStudent,
      setAttendanceStatus,
      ensureAttendance,
      setGuardianAccess,
      publishAnnouncement,
      addAnnouncement,
      addLessonPlan,
      setTeacherAccess,
      addUser,
    ],
  )

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext)
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider')
  return ctx
}

/** Helper: attendance summary for one record. */
export function summarizeAttendance(
  record: AttendanceRecord | undefined,
  studentIds: string[],
) {
  if (!record) return { present: 0, absent: 0, total: studentIds.length, rate: 0 }
  let present = 0
  let absent = 0
  for (const id of studentIds) {
    const status = record.statuses[id]
    if (status === 'absent') absent++
    else present++
  }
  const total = studentIds.length
  return {
    present,
    absent,
    total,
    rate: total === 0 ? 0 : Math.round((present / total) * 1000) / 10,
  }
}

export function attendanceForDateClass(
  records: AttendanceRecord[],
  date: string,
  classId: string,
) {
  return records.find((r) => r.date === date && r.classId === classId)
}

/** Build "now" timestamps for demo log inputs (used by modals). */
export function dateTimeToISO(dateKey: string, time: string) {
  const [y, m, d] = dateKey.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const base = startOfDay(new Date(y, m - 1, d))
  return setMinutes(setHours(base, hh || 0), mm || 0).toISOString()
}

export { TODAY_KEY, toDateKey }
