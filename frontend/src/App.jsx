import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { sectionsApi } from './api'
import { useAppStore } from './store'
import TodayPage    from './pages/TodayPage'
import ProgressPage from './pages/ProgressPage'
import DelayedPage  from './pages/DelayedPage'

const NAV = [
  { id: 'today',    label: 'Today',    icon: '◈' },
  { id: 'progress', label: 'Progress', icon: '◉' },
  { id: 'delayed',  label: 'Delayed',  icon: '◷' },
]

export default function App() {
  const { activeView, setView } = useAppStore()

  const { data: sections = [] } = useQuery({
    queryKey: ['sections'],
    queryFn: sectionsApi.getAll,
    staleTime: 5 * 60_000,
  })

  const pages = {
    today:    <TodayPage sections={sections} />,
    progress: <ProgressPage />,
    delayed:  <DelayedPage />,
  }

  return (
    <div className="flex flex-col h-[100dvh] max-w-[430px] mx-auto bg-[#0a0a0a] relative overflow-hidden">
      {/* Page */}
      <div className="flex-1 min-h-0 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0"
          >
            {pages[activeView]}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-shrink-0 border-t border-white/5 bg-[#0a0a0a]/90 backdrop-blur-xl">
        <div className="flex">
          {NAV.map(n => (
            <button
              key={n.id}
              onClick={() => setView(n.id)}
              className={`nav-btn ${activeView === n.id ? 'active' : ''}`}
            >
              {activeView === n.id && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-white rounded-full"
                />
              )}
              <span className="text-xl leading-none">{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
