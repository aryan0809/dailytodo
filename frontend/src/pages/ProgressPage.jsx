import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts'
import { statsApi } from '../api'
import { useAppStore } from '../store'
import { fmtShort, fmtMed } from '../utils'

const RANGES = ['week', 'month', 'year']

export default function ProgressPage() {
  const { statsRange, setStatsRange } = useAppStore()

  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats', statsRange],
    queryFn: () => statsApi.get(statsRange),
    staleTime: 60_000,
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-full text-white/20 text-sm">Loading…</div>
  )

  const chartData = (stats?.dailyData || []).map(d => ({
    ...d,
    label: statsRange === 'week' ? fmtShort(d.date) : fmtMed(d.date),
  }))

  return (
    <div className="h-full overflow-y-auto px-5 pt-5 pb-6">
      {/* Header */}
      <h1 className="text-2xl font-black mb-5">Progress</h1>

      {/* Range tabs */}
      <div className="flex gap-1 glass rounded-2xl p-1 mb-6">
        {RANGES.map(r => (
          <button
            key={r}
            onClick={() => setStatsRange(r)}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${statsRange === r ? 'bg-white text-black' : 'text-white/40'}`}
          >
            {r.charAt(0).toUpperCase() + r.slice(1)}
          </button>
        ))}
      </div>

      {/* Overall stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Done', value: stats?.completedTasks || 0, color: 'text-emerald-400' },
          { label: 'Rate', value: `${stats?.rate || 0}%`, color: stats?.rate >= 70 ? 'text-emerald-400' : 'text-amber-400' },
          { label: 'Streak', value: `${stats?.streak || 0}d`, color: 'text-blue-400' },
        ].map(s => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-4 text-center"
          >
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-white/30 uppercase tracking-widest mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Bar chart */}
      {chartData.length > 0 && (
        <div className="glass rounded-2xl p-4 mb-6">
          <p className="text-xs text-white/30 uppercase tracking-widest mb-4">Daily completion</p>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={chartData} barSize={statsRange === 'week' ? 24 : statsRange === 'month' ? 8 : 4} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <XAxis
                dataKey="label"
                tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval={statsRange === 'week' ? 0 : statsRange === 'month' ? 4 : 12}
              />
              <Tooltip
                cursor={false}
                contentStyle={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                formatter={(v, name) => [v, name === 'completed' ? 'Done' : 'Total']}
              />
              <Bar dataKey="completed" radius={[4, 4, 0, 0]}>
                {chartData.map((d, i) => (
                  <Cell key={i} fill={d.completed === d.total && d.total > 0 ? '#52C97A' : 'rgba(255,255,255,0.3)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-white/20 text-center mt-2">
            {stats?.completedTasks} of {stats?.totalTasks} tasks completed
          </p>
        </div>
      )}

      {/* Section breakdown */}
      {stats?.sections?.length > 0 && (
        <div>
          <p className="text-xs text-white/30 uppercase tracking-widest mb-3">By section</p>
          <div className="space-y-3">
            {stats.sections.sort((a, b) => b.rate - a.rate).map((s, i) => (
              <motion.div
                key={s.sectionId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass rounded-2xl p-4"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{s.emoji}</span>
                    <span className="text-sm font-semibold">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {s.streak > 0 && (
                      <span className="text-[11px] text-blue-400 font-medium">{s.streak}d streak 🔥</span>
                    )}
                    <span className="text-sm font-black" style={{ color: s.color }}>
                      {s.rate}%
                    </span>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: s.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${s.rate}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut', delay: i * 0.05 }}
                  />
                </div>
                <p className="text-[11px] text-white/20 mt-1.5">{s.completed} of {s.total} tasks</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {(!stats?.sections?.length && !chartData.length) && (
        <div className="text-center py-14">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-white/30 text-sm">No data yet.<br />Save a day to start tracking.</p>
        </div>
      )}
    </div>
  )
}
