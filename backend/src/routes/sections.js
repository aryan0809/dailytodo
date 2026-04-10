const router = require('express').Router();
const Section = require('../models/Section');
const userId = require('../middleware/userId');

const DEFAULT_SECTIONS = [
  { name: 'Fitness',      emoji: '🏋️',  color: '#FF6B6B', order: 0 },
  { name: 'Mindfulness',  emoji: '🧘',  color: '#4ECDC4', order: 1 },
  { name: 'Hobby',        emoji: '🎨',  color: '#FFE66D', order: 2 },
];

// GET /api/sections — get or seed sections
router.get('/', userId, async (req, res) => {
  try {
    let sections = await Section.find({ userId: req.userId }).sort('order');
    if (sections.length === 0) {
      sections = await Section.insertMany(
        DEFAULT_SECTIONS.map(s => ({ ...s, userId: req.userId, isDefault: true }))
      );
    }
    res.json(sections);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/sections
router.post('/', userId, async (req, res) => {
  try {
    const count = await Section.countDocuments({ userId: req.userId });
    const section = await Section.create({ ...req.body, userId: req.userId, order: count });
    res.status(201).json(section);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH /api/sections/:id
router.patch('/:id', userId, async (req, res) => {
  try {
    const section = await Section.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );
    if (!section) return res.status(404).json({ error: 'Not found' });
    res.json(section);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/sections/:id
router.delete('/:id', userId, async (req, res) => {
  try {
    await Section.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
