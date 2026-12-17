import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { pageVariants, springSoft } from '../../lib/motion'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const outlet = useOutlet()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-[276px] shrink-0 p-4 pr-0 lg:block">
        <Sidebar activeLayoutId="sidebar-active-desktop" />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="nav-backdrop"
              className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              key="nav-drawer"
              className="fixed inset-y-0 left-0 z-[70] w-[292px] p-3 lg:hidden"
              initial={{ x: '-106%' }}
              animate={{ x: 0 }}
              exit={{ x: '-106%' }}
              transition={springSoft}
            >
              <Sidebar
                activeLayoutId="sidebar-active-mobile"
                onNavigate={() => setMobileOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenNav={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 pb-14 pt-6 sm:px-6 lg:px-8 lg:pt-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="min-h-full"
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="border-t border-line/70 px-4 py-5 text-center text-xs text-ink-3 sm:px-6 lg:px-8">
          Little Sprouts Kindergarten · Demo dashboard with sample data
        </footer>
      </div>
    </div>
  )
}
