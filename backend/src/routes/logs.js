const router = require('express').Router();
const DayLog = require('../models/DayLog');
const Task = require('../models/Task');
const userId = require('../middleware/userId');

// POST /api/logs/save — save today's log
router.post('/save', userId, async (req, res) => {
  try {
    const { date } = req.body;
    const tasks = await Task.find({ userId: req.userId, scheduledDate: date }).populate('sectionId');

    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'done').length;

    // group by section
    const sectionMap = {};
    tasks.forEach(t => {
      const sid = t.sectionId?._id?.toString() || 'none';
      if (!sectionMap[sid]) {
        sectionMap[sid] = {
          sectionId: t.sectionId?._id || null,
          name: t.sectionId?.name || 'General',
          emoji: t.sectionId?.emoji || '📋',
          color: t.sectionId?.color || '#888',
          total: 0, completed: 0,
        };
      }
      sectionMap[sid].total++;
      if (t.status === 'done') sectionMap[sid].completed++;
    });

    const log = await DayLog.findOneAndUpdate(
      { userId: req.userId, date },
      { saved: true, totalTasks: total, completedTasks: completed, sectionStats: Object.values(sectionMap) },
      { upsert: true, new: true }
    );
    res.json(log);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/logs?from=YYYY-MM-DD&to=YYYY-MM-DD
router.get('/', userId, async (req, res) => {
  try {
    const { from, to } = req.query;
    const filter = { userId: req.userId };
    if (from && to) filter.date = { $gte: from, $lte: to };
    const logs = await DayLog.find(filter).sort('date');
    res.json(logs);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
