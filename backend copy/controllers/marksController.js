const Marks = require('../models/Marks');
const Student = require('../models/Student');

const withCalculatedMarks = (markDoc) => {
  const mark = markDoc.toObject ? markDoc.toObject() : markDoc;
  const total = Number(mark.assignment || 0) + Number(mark.midTerm || 0) + Number(mark.final || 0);
  return {
    ...mark,
    total,
    percentage: Number(((total / 300) * 100).toFixed(2)),
  };
};

const addMarks = async (req, res) => {
  const { studentId, subject, assignment, midTerm, final } = req.body;

  try {
    const existingMarks = await Marks.findOneAndUpdate(
      { studentId, subject },
      {
        assignment,
        midTerm,
        final,
        total: Number(assignment || 0) + Number(midTerm || 0) + Number(final || 0),
        percentage: Number((((Number(assignment || 0) + Number(midTerm || 0) + Number(final || 0)) / 300) * 100).toFixed(2)),
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).populate('studentId', 'name rollNo class');
    return res.status(200).json(withCalculatedMarks(existingMarks));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getMarksByStudent = async (req, res) => {
  try {
    if (req.user?.role === 'student') {
      const ownStudentProfile = await Student.findOne({ userId: req.user._id }).select('_id');
      if (!ownStudentProfile) {
        return res.status(403).json({ message: 'Student profile not linked to this account' });
      }
      if (ownStudentProfile._id.toString() !== req.params.studentId) {
        return res.status(403).json({ message: 'You can only access your own marks' });
      }
    }

    const marks = await Marks.find({ studentId: req.params.studentId }).populate('studentId', 'name rollNo class');
    return res.json(marks.map((entry) => withCalculatedMarks(entry)));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { addMarks, getMarksByStudent };
