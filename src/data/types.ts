import type { AvatarTone, ClassTheme } from '../lib/tones'

export type ActivityType =
  | 'meal'
  | 'nap'
  | 'diaper'
  | 'bath'
  | 'temperature'
  | 'health'
  | 'activity'

export type Relationship = 'Father' | 'Mother' | 'Grandparent' | 'Guardian'

export interface ClassRoom {
  id: string
  name: string
  ageGroup: string
  ageOfChildren: number
  teacherId: string
  theme: ClassTheme
  room: string
  emoji: string
}

export interface Teacher {
  id: string
  name: string
  role: string
  email: string
  phone: string
  classIds: string[]
  appAccess: boolean
  avatarTone: AvatarTone
}

export interface Student {
  id: string
  fullName: string
  studentId: string
  age: number
  classId: string
  address: string
  approvedPlates: string[]
  avatarTone: AvatarTone
  joinedOn: string
  allergies?: string
}

export interface Guardian {
  id: string
  fullName: string
  email: string
  phone: string
  relationship: Relationship
  studentIds: string[]
  primaryContact: boolean
  appAccess: 'connected' | 'invite'
}

export interface DailyLog {
  id: string
  loggedAt: string
  teacherId: string
  activity: ActivityType
  studentIds: string[]
  note?: string
  mealType?: string
  sleepStart?: string
  sleepEnd?: string
  temperature?: number
  healthy?: boolean
  symptoms?: string
  medicine?: string
  category?: 'learning' | 'activity' | 'other'
  media?: string[]
}

export interface AttendanceRecord {
  id: string
  date: string
  classId: string
  teacherId: string
  statuses: Record<string, 'present' | 'absent'>
}

export interface LessonPlan {
  id: string
  date: string
  time: string
  subject: string
  teacherId: string
  classIds: string[]
  numberOfChildren: number
  ageOfChildren: number
  contentStandard?: string
  learningStandard?: string
  learningOutcomes?: string
  activityOfLesson?: string
  materials?: string
  notes?: string
  workResults?: string[]
}

export interface Announcement {
  id: string
  kind: 'class' | 'student'
  title: string
  description: string
  classId?: string
  studentId?: string
  publishedAt: string | null
  createdAt: string
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: string
  linkedTo?: string
  status: 'active' | 'invited'
  lastActive: string | null
  avatarTone: AvatarTone
}
