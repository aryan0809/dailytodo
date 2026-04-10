const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  userId:        { type: String, required: true, index: true },
  text:          { type: String, required: true, trim: true },
  sectionId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Section', default: null },
  scheduledDate: { type: String, required: true },   // YYYY-MM-DD
  originalDate:  { type: String, required: true },
  status:        { type: String, enum: ['pending', 'done', 'skipped'], default: 'pending' },
  completedDate: { type: String, default: null },
  carryCount:    { type: Number, default: 0 },
}, { timestamps: true });

taskSchema.index({ userId: 1, scheduledDate: 1 });
taskSchema.index({ userId: 1, sectionId: 1 });
module.exports = mongoose.model('Task', taskSchema);
