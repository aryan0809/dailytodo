const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
  userId:    { type: String, required: true, index: true },
  name:      { type: String, required: true, trim: true },
  emoji:     { type: String, default: '⚡' },
  color:     { type: String, default: '#6C63FF' },
  order:     { type: Number, default: 0 },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

sectionSchema.index({ userId: 1, order: 1 });
module.exports = mongoose.model('Section', sectionSchema);
