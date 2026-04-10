import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tasksApi } from '../api'
import { today } from '../utils'

export default function TaskItem({ task, onToggle }) {
  const qc = useQueryClient()
  const date = today()

  const deleteMutation = useMutation({
    mutationFn: () => tasksApi.delete(task._id),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ['tasks', date] })
      const prev = qc.getQueryData(['tasks', date])
      qc.setQueryData(['tasks', date], old => old?.filter(t => t._id !== task._id) || [])
      return { prev }
    },
    onError: (_, __, ctx) => qc.setQueryData(['tasks', date], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ['tasks', date] }),
  })

  const sec = task.sectionId
  const color = sec?.color || '#555'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-center gap-3 py-3 group"
    >
      {/* Section color bar */}
      <div className="w-0.5 h-7 rounded-full flex-shrink-0" style={{ background: color, opacity: 0.8 }} />

      {/* Check button */}
      <button
        onClick={() => onToggle(task._id, task.status)}
        className="w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 active:scale-90"
        style={{
          borderColor: task.status === 'done' ? color : 'rgba(255,255,255,0.2)',
          background: task.status === 'done' ? color : 'transparent',
        }}
      >
        {task.status === 'done' && (
          <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} width="10" height="10" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
        )}
      </button>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm leading-snug transition-all duration-200 ${task.status === 'done' ? 'line-through text-white/30' : 'text-white/90'}`}>
          {task.text}
        </p>
        {(task.sectionId || task.carryCount > 0) && (
          <div className="flex items-center gap-2 mt-0.5">
            {task.sectionId && (
              <span className="text-[10px]" style={{ color }}>
                {sec?.emoji} {sec?.name}
              </span>
            )}
            {task.carryCount > 0 && (
              <span className="text-[10px] text-amber-400/70">carried {task.carryCount}×</span>
            )}
          </div>
        )}
      </div>

      {/* Delete */}
      <button
        onClick={() => deleteMutation.mutate()}
        className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all duration-150 p-1 active:scale-90 flex-shrink-0"
      >
        <Trash2 size={13} />
      </button>
    </motion.div>
  )
}
