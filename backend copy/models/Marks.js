const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: String, required: true },
  assignment: { type: Number, default: 0 },
  midTerm: { type: Number, default: 0 },
  final: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 }
}, {
  timestamps: true
});

marksSchema.pre('save', function calculateTotals() {
  const totalMarks = Number(this.assignment || 0) + Number(this.midTerm || 0) + Number(this.final || 0);
  this.total = totalMarks;
  this.percentage = Number(((totalMarks / 300) * 100).toFixed(2));
});

marksSchema.index({ studentId: 1, subject: 1 }, { unique: true });

module.exports = mongoose.model('Marks', marksSchema);
