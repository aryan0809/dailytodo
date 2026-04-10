const router = require('express').Router();
const Task = require('../models/Task');
const userId = require('../middleware/userId');

// GET /api/tasks?date=YYYY-MM-DD
router.get('/', userId, async (req, res) => {
  try {
    const { date } = req.query;
    const filter = { userId: req.userId };
    if (date) filter.scheduledDate = date;
    const tasks = await Task.find(filter).populate('sectionId', 'name emoji color').sort('createdAt');
    res.json(tasks);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/tasks
router.post('/', userId, async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, userId: req.userId });
    await task.populate('sectionId', 'name emoji color');
    res.status(201).json(task);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH /api/tasks/:id
router.patch('/:id', userId, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    ).populate('sectionId', 'name emoji color');
    if (!task) return res.status(404).json({ error: 'Not found' });
    res.json(task);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/tasks/:id
router.delete('/:id', userId, async (req, res) => {
  try {
    await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/tasks/carry — carry selected tasks to next day
router.post('/carry', userId, async (req, res) => {
  try {
    const { carryIds, skipIds, tomorrow } = req.body;
    await Task.updateMany(
      { _id: { $in: carryIds }, userId: req.userId },
      { $set: { scheduledDate: tomorrow }, $inc: { carryCount: 1 } }
    );
    await Task.updateMany(
      { _id: { $in: skipIds }, userId: req.userId },
      { status: 'skipped' }
    );
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
