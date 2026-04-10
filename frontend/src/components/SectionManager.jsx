import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Check } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { sectionsApi } from '../api'
import { getSectionEmoji } from '../utils'

const COLORS = ['#FF6B6B','#4ECDC4','#FFE66D','#6C63FF','#FF8E53','#52C97A','#F093FB','#4facfe','#43e97b','#fa709a']
const PRESETS = [
  { name: 'Fitness', emoji: '🏋️', color: '#FF6B6B' },
  { name: 'Mindfulness', emoji: '🧘', color: '#4ECDC4' },
  { name: 'Hobby', emoji: '🎨', color: '#FFE66D' },
  { name: 'Work', emoji: '💼', color: '#6C63FF' },
  { name: 'Learning', emoji: '📚', color: '#4facfe' },
  { name: 'Health', emoji: '🏥', color: '#52C97A' },
]

export default function SectionManager({ sections, onClose }) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('⚡')
  const [color, setColor] = useState(COLORS[0])
  const qc = useQueryClient()

  const createMutation = useMutation({
    mutationFn: sectionsApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['sections'] }); setName(''); },
  })

  const deleteMutation = useMutation({
    mutationFn: sectionsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sections'] }),
  })

  function addSection() {
    if (!name.trim()) return
    createMutation.mutate({ name: name.trim(), emoji, color })
  }

  function addPreset(p) {
    createMutation.mutate(p)
  }

  const existingNames = new Set(sections.map(s => s.name.toLowerCase()))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-end z-50"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="glass w-full rounded-t-3xl p-6 max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">Manage Sections</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Current sections */}
        <div className="space-y-2 mb-6">
          {sections.map(s => (
            <div key={s._id} className="flex items-center gap-3 p-3 glass rounded-2xl">
              <span className="text-lg">{s.emoji}</span>
              <span className="text-sm font-medium flex-1">{s.name}</span>
              <div className="w-3 h-3 rounded-full" style={{ background: s.color }} />
              <button
                onClick={() => deleteMutation.mutate(s._id)}
                className="text-white/20 hover:text-red-400 transition-colors ml-1"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>

        {/* Quick add presets */}
        <p className="text-xs text-white/30 uppercase tracking-widest mb-3">Quick add</p>
        <div className="grid grid-cols-3 gap-2 mb-6">
          {PRESETS.filter(p => !existingNames.has(p.name.toLowerCase())).map(p => (
            <button
              key={p.name}
              onClick={() => addPreset(p)}
              className="glass-hover rounded-2xl p-3 text-center transition-all active:scale-95"
            >
              <div className="text-xl mb-1">{p.emoji}</div>
              <div className="text-xs text-white/60">{p.name}</div>
            </button>
          ))}
        </div>

        {/* Custom section */}
        <p className="text-xs text-white/30 uppercase tracking-widest mb-3">Custom</p>
        <div className="flex gap-2 mb-3">
          <input
            value={emoji}
            onChange={e => setEmoji(e.target.value)}
            className="input-base w-14 text-center text-xl"
            maxLength={2}
          />
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addSection()}
            placeholder="Section name…"
            className="input-base flex-1"
          />
          <button onClick={addSection} className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center text-black flex-shrink-0 active:scale-90">
            <Plus size={18} />
          </button>
        </div>
        <div className="flex gap-2 flex-wrap">
          {COLORS.map(c => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className="w-7 h-7 rounded-full transition-all active:scale-90"
              style={{ background: c, outline: color === c ? `3px solid ${c}` : 'none', outlineOffset: 2 }}
            />
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}
