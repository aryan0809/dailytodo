import { useState } from 'react'
import { motion } from 'framer-motion'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tasksApi, logsApi } from '../api'
import { addDays, today } from '../utils'
import { useAppStore } from '../store'

export default function CarryModal({ tasks }) {
  const { setShowCarry } = useAppStore()
  const [selected, setSelected] = useState(tasks.map(t => t._id))
  const qc = useQueryClient()
  const date = today()

  const carryMutation = useMutation({
    mutationFn: ({ carryIds, skipIds }) =>
      tasksApi.carry({ carryIds, skipIds, tomorrow: addDays(date, 1) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
      setShowCarry(false)
    },
  })

  function toggle(id) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  function confirm() {
    const skipIds = tasks.filter(t => !selected.includes(t._id)).map(t => t._id)
    carryMutation.mutate({ carryIds: selected, skipIds })
  }

  function skipAll() {
    carryMutation.mutate({ carryIds: [], skipIds: tasks.map(t => t._id) })
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-end z-50"
      onClick={e => e.target === e.currentTarget && skipAll()}
    >
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        className="glass w-full rounded-t-3xl p-6 max-h-[75vh] overflow-y-auto"
      >
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-6" />
        <h3 className="text-lg font-bold mb-1">Unfinished tasks</h3>
        <p className="text-white/40 text-sm mb-5">Pick what to carry to tomorrow</p>

        <div className="space-y-0 divide-y divide-white/5">
          {tasks.map(task => {
            const sel = selected.includes(task._id)
            const color = task.sectionId?.color || '#888'
            return (
              <div
                key={task._id}
                onClick={() => toggle(task._id)}
                className="flex items-center gap-3 py-3.5 cursor-pointer"
              >
                <div
                  className="w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all"
                  style={{ borderColor: sel ? color : 'rgba(255,255,255,0.2)', background: sel ? color : 'transparent' }}
                >
                  {sel && <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </div>
                <span className="text-sm text-white/80">{task.text}</span>
                {task.sectionId && (
                  <span className="ml-auto text-[10px]" style={{ color }}>
                    {task.sectionId.emoji}
                  </span>
                )}
              </div>
            )
          })}
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={skipAll} className="btn-ghost flex-1">Skip all</button>
          <button
            onClick={confirm}
            disabled={carryMutation.isPending}
            className="btn-primary flex-[2]"
          >
            {selected.length > 0 ? `Carry ${selected.length} →` : 'Done'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
