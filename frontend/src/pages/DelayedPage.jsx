import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { tasksApi } from '../api'
import { today } from '../utils'

export default function DelayedPage() {
  const td = today()

  const { data: allTasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => tasksApi.getByDate(),
    staleTime: 60_000,
  })

  const never    = allTasks.filter(t => t.status === 'pending' && t.scheduledDate < td && t.originalDate < td)
  const carried  = allTasks.filter(t => t.carryCount > 0 && t.status === 'pending')
  const lateDone = allTasks.filter(t => t.status === 'done' && t.completedDate && t.originalDate && t.completedDate !== t.originalDate)

  function daysDiff(a, b) {
    return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000)
  }

  if (isLoading) return (
    <div className="flex items-center justify-center h-full text-white/20 text-sm">Loading…</div>
  )

  const Section = ({ title, items, renderBadge, dim }) => items.length === 0 ? null : (
    <div className="mb-6">
      <p className="text-[11px] text-white/30 uppercase tracking-widest mb-3">{title}</p>
      <div className="space-y-0 divide-y divide-white/5 glass rounded-2xl px-4">
        {items.map((t, i) => {
          const color = t.sectionId?.color || '#555'
          return (
            <motion.div
              key={t._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-3 py-3.5"
            >
              <div className="w-0.5 h-6 rounded-full flex-shrink-0" style={{ background: color }} />
              <span className={`flex-1 text-sm ${dim ? 'line-through text-white/30' : 'text-white/80'}`}>{t.text}</span>
              {t.sectionId && <span className="text-[10px]" style={{ color }}>{t.sectionId.emoji}</span>}
              {renderBadge(t)}
            </motion.div>
          )
        })}
      </div>
    </div>
  )

  const empty = never.length + carried.length + lateDone.length === 0

  return (
    <div className="h-full overflow-y-auto px-5 pt-5 pb-6">
      <h1 className="text-2xl font-black mb-5">Delayed</h1>

      {empty ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">✅</div>
          <p className="text-white/30 text-sm font-medium">No delayed tasks.<br />You're absolutely on track.</p>
        </div>
      ) : (
        <>
          <Section
            title="never done"
            items={never}
            renderBadge={t => (
              <span className="text-[11px] bg-red-500/15 text-red-400 px-2.5 py-1 rounded-full font-semibold whitespace-nowrap">
                {daysDiff(t.originalDate, td)}d overdue
              </span>
            )}
          />
          <Section
            title="carried forward"
            items={carried}
            renderBadge={t => (
              <span className="text-[11px] bg-amber-500/15 text-amber-400 px-2.5 py-1 rounded-full font-semibold whitespace-nowrap">
                ×{t.carryCount} carried
              </span>
            )}
          />
          <Section
            title="done late"
            items={lateDone}
            dim
            renderBadge={t => (
              <span className="text-[11px] bg-white/5 text-white/30 px-2.5 py-1 rounded-full whitespace-nowrap">
                {daysDiff(t.originalDate, t.completedDate)}d late
              </span>
            )}
          />
        </>
      )}
    </div>
  )
}
