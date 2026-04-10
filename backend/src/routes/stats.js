const router = require('express').Router();
const DayLog = require('../models/DayLog');
const Task = require('../models/Task');
const userId = require('../middleware/userId');

// GET /api/stats?range=week|month|year
router.get('/', userId, async (req, res) => {
  try {
    const { range = 'week' } = req.query;
    const today = new Date().toISOString().split('T')[0];
    const days = range === 'week' ? 7 : range === 'month' ? 30 : 365;

    const from = new Date();
    from.setDate(from.getDate() - (days - 1));
    const fromStr = from.toISOString().split('T')[0];

    const logs = await DayLog.find({ userId: req.userId, date: { $gte: fromStr, $lte: today } });

    // overall totals
    const totalTasks = logs.reduce((s, l) => s + l.totalTasks, 0);
    const completedTasks = logs.reduce((s, l) => s + l.completedTasks, 0);

    // section breakdown
    const sectionMap = {};
    logs.forEach(log => {
      log.sectionStats.forEach(s => {
        const key = s.sectionId?.toString() || 'none';
        if (!sectionMap[key]) sectionMap[key] = { sectionId: key, name: s.name, emoji: s.emoji, color: s.color, total: 0, completed: 0 };
        sectionMap[key].total += s.total;
        sectionMap[key].completed += s.completed;
      });
    });

    // streak — consecutive days with 100% completion
    let streak = 0;
    const sortedLogs = [...logs].sort((a, b) => b.date.localeCompare(a.date));
    for (const log of sortedLogs) {
      if (log.date > today) continue;
      if (log.totalTasks > 0 && log.completedTasks === log.totalTasks) streak++;
      else if (log.totalTasks > 0) break;
    }

    // section streaks
    const sectionStreaks = {};
    Object.keys(sectionMap).forEach(key => {
      let s = 0;
      for (const log of sortedLogs) {
        if (log.date > today) continue;
        const ss = log.sectionStats.find(x => x.sectionId?.toString() === key);
        if (ss && ss.total > 0 && ss.completed === ss.total) s++;
        else if (ss && ss.total > 0) break;
      }
      sectionStreaks[key] = s;
    });

    // daily data for charts
    const dailyData = logs.map(l => ({
      date: l.date, total: l.totalTasks, completed: l.completedTasks,
      rate: l.totalTasks > 0 ? Math.round(l.completedTasks / l.totalTasks * 100) : 0,
    }));

    res.json({
      totalTasks, completedTasks,
      rate: totalTasks > 0 ? Math.round(completedTasks / totalTasks * 100) : 0,
      streak,
      sections: Object.values(sectionMap).map(s => ({
        ...s,
        rate: s.total > 0 ? Math.round(s.completed / s.total * 100) : 0,
        streak: sectionStreaks[s.sectionId] || 0,
      })),
      dailyData,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
