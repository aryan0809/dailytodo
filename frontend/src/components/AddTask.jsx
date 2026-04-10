import { useState } from 'react'
import { Plus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tasksApi } from '../api'
import { today } from '../utils'

export default function AddTask({ sections }) {
  const [text, setText] = useState('')
  const [sectionId, setSectionId] = useState(null)
  const [open, setOpen] = useState(false)
  const qc = useQueryClient()
  const date = today()

  const addMutation = useMutation({
    mutationFn: (data) => tasksApi.create(data),
    onMutate: async (newTask) => {
      await qc.cancelQueries({ queryKey: ['tasks', date] })
      const prev = qc.getQueryData(['tasks', date])
      const tempTask = {
        _id: 'temp_' + Date.now(),
        ...newTask,
        status: 'pending',
        carryCount: 0,
        sectionId: sections?.find(s => s._id === newTask.sectionId) || null,
      }
      qc.setQueryData(['tasks', date], old => [...(old || []), tempTask])
      return { prev }
    },
    onError: (_, __, ctx) => qc.setQueryData(['tasks', date], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ['tasks', date] }),
  })

  function submit() {
    if (!text.trim()) return
    addMutation.mutate({
      text: text.trim(),
      sectionId: sectionId || undefined,
      scheduledDate: date,
      originalDate: date,
    })
    setText('')
    setOpen(false)
  }

  return (
    <div className="mb-4">
      <div className="flex gap-2">
        <input
          className="input-base flex-1"
          placeholder="Add a task…"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          onFocus={() => setOpen(true)}
        />
        <button
          onClick={submit}
          className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center text-black active:scale-90 transition-all flex-shrink-0 hover:bg-white/90"
        >
          <Plus size={20} strokeWidth={2.5} />
        </button>
      </div>

      <AnimatePresence>
        {open && sections?.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-2 pt-3">
              <button
                onClick={() => setSectionId(null)}
                className={`section-pill border ${!sectionId ? 'bg-white/10 border-white/30 text-white' : 'border-white/10 text-white/40'}`}
              >
                📋 General
              </button>
              {sections.map(s => (
                <button
                  key={s._id}
                  onClick={() => setSectionId(s._id === sectionId ? null : s._id)}
                  className="section-pill border"
                  style={{
                    background: sectionId === s._id ? s.color + '30' : 'transparent',
                    borderColor: sectionId === s._id ? s.color : 'rgba(255,255,255,0.1)',
                    color: sectionId === s._id ? s.color : 'rgba(255,255,255,0.4)',
                  }}
                >
                  {s.emoji} {s.name}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
