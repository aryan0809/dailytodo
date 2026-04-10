import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Settings2 } from 'lucide-react'
import { tasksApi, logsApi } from '../api'
import { today, fmtLong, getMotivationalMessage } from '../utils'
import { useAppStore } from '../store'
import TaskItem from '../components/TaskItem'
import AddTask from '../components/AddTask'
import CarryModal from '../components/CarryModal'
import SectionManager from '../components/SectionManager'

export default function TodayPage({ sections }) {
  const date = today()
  const [showSections, setShowSections] = useState(false)
  const { showCarryModal, pendingCarryTasks, setShowCarry } = useAppStore()
  const qc = useQueryClient()

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks', date],
    queryFn: () => tasksApi.getByDate(date),
    staleTime: 30_000,
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }) =>
      tasksApi.update(id, {
        status: status === 'done' ? 'pending' : 'done',
        completedDate: status === 'done' ? null : date,
      }),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ['tasks', date] })
      const prev = qc.getQueryData(['tasks', date])
      qc.setQueryData(['tasks', date], old =>
        old?.map(t => t._id === id ? { ...t, status: status === 'done' ? 'pending' : 'done' } : t) || []
      )
      return { prev }
    },
    onError: (_, __, ctx) => qc.setQueryData(['tasks', date], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ['tasks', date] }),
  })

  const saveMutation = useMutation({
    mutationFn: () => logsApi.save(date),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stats'] })
      const pending = tasks.filter(t => t.status === 'pending')
      if (pending.length > 0) setShowCarry(true, pending)
    },
  })

  const done = tasks.filter(t => t.status === 'done').length
  const total = tasks.length
  const pct = total > 0 ? Math.round(done / total * 100) : 0
  const mot = getMotivationalMessage(pct)

  // Group by section
  const grouped = {}
  const noSection = []
  tasks.forEach(t => {
    if (t.sectionId) {
      const key = t.sectionId._id
      if (!grouped[key]) grouped[key] = { section: t.sectionId, tasks: [] }
      grouped[key].tasks.push(t)
    } else {
      noSection.push(t)
    }
  })

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 flex-shrink-0">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] text-white/30 uppercase tracking-widest">{fmtLong(date)}</p>
            <h1 className="text-2xl font-black mt-0.5">Today</h1>
          </div>
          <div className="flex items-center gap-3">
            {total > 0 && (
              <motion.div
                key={`${done}/${total}`}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className={`glass rounded-2xl px-3.5 py-2 text-lg font-black ${done === total && total > 0 ? 'text-emerald-400' : 'text-white'}`}
              >
                {done}/{total}
              </motion.div>
            )}
            <button
              onClick={() => setShowSections(true)}
              className="glass rounded-2xl w-10 h-10 flex items-center justify-center text-white/40 hover:text-white transition-colors active:scale-90"
            >
              <Settings2 size={16} />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        {total > 0 && (
          <div className="mt-4 h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: done === total ? '#52C97A' : 'rgba(255,255,255,0.4)' }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
        )}

        {/* Section progress pills */}
        {Object.values(grouped).length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {Object.values(grouped).map(({ section, tasks: st }) => {
              const d = st.filter(t => t.status === 'done').length
              return (
                <div key={section._id} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                  style={{ background: section.color + '18', color: section.color }}>
                  {section.emoji} {d}/{st.length}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Scrollable task area */}
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <AddTask sections={sections} />

        {isLoading ? (
          <div className="flex items-center justify-center py-12 text-white/20 text-sm">Loading…</div>
        ) : total === 0 ? (
          <div className="text-center py-14">
            <div className="text-4xl mb-3">✦</div>
            <p className="text-white/30 text-sm">Nothing yet.<br />Add your first task above.</p>
          </div>
        ) : (
          <AnimatePresence>
            {/* Grouped by section */}
            {Object.values(grouped).map(({ section, tasks: st }) => (
              <div key={section._id} className="mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">{section.emoji}</span>
                  <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: section.color }}>
                    {section.name}
                  </span>
                </div>
                <div className="divide-y divide-white/5">
                  {st.map(t => (
                    <TaskItem key={t._id} task={t} onToggle={(id, status) => toggleMutation.mutate({ id, status })} />
                  ))}
                </div>
              </div>
            ))}

            {/* No section tasks */}
            {noSection.length > 0 && (
              <div className="divide-y divide-white/5">
                {noSection.map(t => (
                  <TaskItem key={t._id} task={t} onToggle={(id, status) => toggleMutation.mutate({ id, status })} />
                ))}
              </div>
            )}
          </AnimatePresence>
        )}

        {/* Motivational message + save */}
        {total > 0 && (
          <div className="mt-4">
            {done > 0 && (
              <p className={`text-xs text-center mb-3 ${mot.color}`}>{mot.msg}</p>
            )}
            <button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || total === 0}
              className="btn-primary w-full"
            >
              {saveMutation.isPending ? 'Saving…' : done === total && total > 0 ? '✓ Save perfect day' : 'Save day'}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showCarryModal && <CarryModal tasks={pendingCarryTasks} />}
        {showSections && <SectionManager sections={sections} onClose={() => setShowSections(false)} />}
      </AnimatePresence>
    </div>
  )
}
