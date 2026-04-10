const mongoose = require('mongoose');

const dayLogSchema = new mongoose.Schema({
  userId:         { type: String, required: true, index: true },
  date:           { type: String, required: true },   // YYYY-MM-DD
  saved:          { type: Boolean, default: true },
  totalTasks:     { type: Number, default: 0 },
  completedTasks: { type: Number, default: 0 },
  sectionStats:   [{
    sectionId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Section' },
    name:       String,
    emoji:      String,
    color:      String,
    total:      { type: Number, default: 0 },
    completed:  { type: Number, default: 0 },
  }],
}, { timestamps: true });

dayLogSchema.index({ userId: 1, date: 1 }, { unique: true });
module.exports = mongoose.model('DayLog', dayLogSchema);
