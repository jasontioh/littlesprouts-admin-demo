import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { AnnouncementsPage } from './pages/Announcements'
import { AttendancePage } from './pages/Attendance'
import { ClassesPage } from './pages/Classes'
import { DailyLogsPage } from './pages/DailyLogs'
import { DashboardPage } from './pages/Dashboard'
import { GuardiansPage } from './pages/Guardians'
import { LessonPlansPage } from './pages/LessonPlans'
import { StudentsPage } from './pages/Students'
import { TeachersPage } from './pages/Teachers'
import { UsersPage } from './pages/Users'
import { AppStoreProvider } from './store/AppStore'
import { ThemeProvider } from './store/ThemeContext'
import { ToastProvider } from './store/ToastContext'

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppStoreProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<DashboardPage />} />
                <Route path="daily-logs" element={<DailyLogsPage />} />
                <Route path="attendance" element={<AttendancePage />} />
                <Route path="lesson-plans" element={<LessonPlansPage />} />
                <Route path="students" element={<StudentsPage />} />
                <Route path="classes" element={<ClassesPage />} />
                <Route path="teachers" element={<TeachersPage />} />
                <Route path="guardians" element={<GuardiansPage />} />
                <Route path="announcements" element={<AnnouncementsPage />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AppStoreProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
