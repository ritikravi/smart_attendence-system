const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  className: { type: String, required: true },
  teacher: { type: String, required: true },
  time: { type: String, required: true },
  room: { type: String, required: true },
  dayOfWeek: { type: String, required: true }
}, {
  timestamps: true
});

module.exports = mongoose.model('Schedule', scheduleSchema);
