const mongoose = require('mongoose');

const feesSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'partial', 'paid'],
      default: 'pending',
    },
    lastPaymentDate: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

feesSchema.pre('save', function updateStatus() {
  if (this.paidAmount <= 0) {
    this.status = 'pending';
  } else if (this.paidAmount < this.totalAmount) {
    this.status = 'partial';
  } else {
    this.status = 'paid';
  }
});

module.exports = mongoose.model('Fees', feesSchema);
