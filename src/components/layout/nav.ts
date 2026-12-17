import {
  BookOpenCheck,
  CalendarCheck2,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  Megaphone,
  NotebookPen,
  School,
  ShieldCheck,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  description: string
  end?: boolean
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      {
        to: '/',
        label: 'Dashboard',
        icon: LayoutDashboard,
        description: 'Today at a glance',
        end: true,
      },
    ],
  },
  {
    label: 'Daily operations',
    items: [
      {
        to: '/daily-logs',
        label: 'Daily Logs',
        icon: NotebookPen,
        description: 'Meals, naps, learning and more',
      },
      {
        to: '/attendance',
        label: 'Attendance',
        icon: CalendarCheck2,
        description: 'Daily class attendance',
      },
      {
        to: '/lesson-plans',
        label: 'Lesson Plans',
        icon: BookOpenCheck,
        description: 'Planned learning activities',
      },
    ],
  },
  {
    label: 'Our community',
    items: [
      {
        to: '/students',
        label: 'Students',
        icon: GraduationCap,
        description: 'Enrolled little sprouts',
      },
      {
        to: '/classes',
        label: 'Classes',
        icon: School,
        description: 'Classrooms and teachers',
      },
      {
        to: '/teachers',
        label: 'Teachers',
        icon: UsersRound,
        description: 'Our teaching team',
      },
      {
        to: '/guardians',
        label: 'Guardians',
        icon: HeartHandshake,
        description: 'Parents and guardians',
      },
    ],
  },
  {
    label: 'Communication',
    items: [
      {
        to: '/announcements',
        label: 'Announcements',
        icon: Megaphone,
        description: 'Class and student notices',
      },
    ],
  },
  {
    label: 'Workspace',
    items: [
      {
        to: '/users',
        label: 'Users & Access',
        icon: ShieldCheck,
        description: 'Admin accounts and app access',
      },
    ],
  },
]

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items)
