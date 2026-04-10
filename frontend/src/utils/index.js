export function today() {
  return new Date().toISOString().split('T')[0]
}

export function addDays(ds, n) {
  const d = new Date(ds + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

export function fmtLong(ds) {
  return new Date(ds + 'T12:00:00').toLocaleDateString('en-IN', {
    weekday: 'long', month: 'long', day: 'numeric',
  })
}

export function fmtShort(ds) {
  return new Date(ds + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 2)
}

export function fmtMed(ds) {
  return new Date(ds + 'T12:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
}

export function getMotivationalMessage(rate) {
  if (rate === 100) return { msg: "Perfect day. You crushed it 🔥", color: "text-emerald-400" }
  if (rate >= 80)  return { msg: "So close to perfect. Keep it up ⚡", color: "text-yellow-400" }
  if (rate >= 60)  return { msg: "Solid effort. Tomorrow, go harder 💪", color: "text-blue-400" }
  if (rate >= 40)  return { msg: "Halfway there. You can do better 🎯", color: "text-orange-400" }
  if (rate > 0)    return { msg: "Rough day. Reset and bounce back 🌅", color: "text-red-400" }
  return { msg: "Start somewhere. Anything counts ✨", color: "text-purple-400" }
}

export function getSectionEmoji(name) {
  const map = {
    fitness: '🏋️', mindfulness: '🧘', hobby: '🎨', work: '💼',
    health: '🏥', learning: '📚', social: '👥', finance: '💰',
    creative: '✏️', general: '📋',
  }
  return map[name?.toLowerCase()] || '⚡'
}
