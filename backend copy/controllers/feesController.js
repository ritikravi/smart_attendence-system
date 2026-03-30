const Fees = require('../models/Fees');
const Student = require('../models/Student');

const addFees = async (req, res) => {
  const { studentId, totalAmount, dueDate, notes } = req.body;

  try {
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const fees = await Fees.create({
      studentId,
      totalAmount,
      dueDate,
      notes: notes || '',
    });

    const populated = await Fees.findById(fees._id).populate('studentId', 'name rollNo class userId');
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const payFees = async (req, res) => {
  const { amount } = req.body;

  try {
    const fees = await Fees.findById(req.params.id);
    if (!fees) {
      return res.status(404).json({ message: 'Fees record not found' });
    }

    const paymentAmount = Number(amount || 0);
    if (paymentAmount <= 0) {
      return res.status(400).json({ message: 'Payment amount must be greater than zero' });
    }

    const updatedPaidAmount = Math.min(fees.totalAmount, fees.paidAmount + paymentAmount);
    fees.paidAmount = updatedPaidAmount;
    fees.lastPaymentDate = new Date();

    await fees.save();
    const populated = await Fees.findById(fees._id).populate('studentId', 'name rollNo class userId');
    return res.status(200).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getFees = async (req, res) => {
  try {
    const fees = await Fees.find({})
      .populate('studentId', 'name rollNo class userId')
      .sort({ createdAt: -1 });

    return res.status(200).json(fees);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getMyFees = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found for this account' });
    }

    const fees = await Fees.find({ studentId: student._id })
      .populate('studentId', 'name rollNo class userId')
      .sort({ createdAt: -1 });

    return res.status(200).json(fees);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addFees,
  payFees,
  getFees,
  getMyFees,
};
