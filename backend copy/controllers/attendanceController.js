const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

const normalizeDate = (rawDate) => {
  // Always normalize to UTC midnight to avoid server-timezone issues
  const date = new Date(rawDate);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

const markAttendance = async (req, res) => {
  const { studentId, date, status } = req.body;

  try {
    const normalizedDate = normalizeDate(date);
    const existing = await Attendance.findOne({ studentId, date: normalizedDate });

    if (existing) {
      return res.status(409).json({ message: 'Attendance already marked for this student and date' });
    }

    const attendance = await Attendance.create({
      studentId,
      date: normalizedDate,
      status,
    });
    return res.status(201).json(attendance);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getAttendanceByDate = async (req, res) => {
  const { date } = req.query;

  try {
    const queryDate = normalizeDate(date);
    const attendance = await Attendance.find({ date: queryDate }).populate('studentId', 'name rollNo class');
    return res.json(attendance);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getAttendanceByStudent = async (req, res) => {
  try {
    if (req.user?.role === 'student') {
      const ownStudentProfile = await Student.findOne({ userId: req.user._id }).select('_id');
      if (!ownStudentProfile) {
        return res.status(403).json({ message: 'Student profile not linked to this account' });
      }
      if (ownStudentProfile._id.toString() !== req.params.id) {
        return res.status(403).json({ message: 'You can only access your own attendance' });
      }
    }

    const attendance = await Attendance.find({ studentId: req.params.id });
    return res.json(attendance);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const markBulkAttendance = async (req, res) => {
  const { date, records } = req.body;

  try {
    const queryDate = normalizeDate(date);

    // Always upsert — update if exists, create if not. No 409 blocking.
    const operations = records.map((record) => ({
      updateOne: {
        filter: { studentId: new mongoose.Types.ObjectId(record.studentId), date: queryDate },
        update: { $set: { status: record.status, date: queryDate, studentId: new mongoose.Types.ObjectId(record.studentId) } },
        upsert: true
      }
    }));

    await Attendance.bulkWrite(operations);
    const updatedAttendance = await Attendance.find({ date: queryDate }).populate('studentId', 'name rollNo class');
    return res.status(200).json(updatedAttendance);
  } catch (error) {
    console.error('Bulk Write Error:', error);
    return res.status(500).json({ message: error.message });
  }
};

const getAttendancePercentageByStudent = async (req, res) => {
  try {
    if (req.user?.role === 'student') {
      const ownStudentProfile = await Student.findOne({ userId: req.user._id }).select('_id');
      if (!ownStudentProfile) {
        return res.status(403).json({ message: 'Student profile not linked to this account' });
      }
      if (ownStudentProfile._id.toString() !== req.params.id) {
        return res.status(403).json({ message: 'You can only access your own attendance percentage' });
      }
    }

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const total = await Attendance.countDocuments({ studentId: req.params.id });
    const present = await Attendance.countDocuments({ studentId: req.params.id, status: 'present' });
    const percentage = total > 0 ? Number(((present / total) * 100).toFixed(2)) : 0;

    return res.status(200).json({
      studentId: req.params.id,
      totalClasses: total,
      presentClasses: present,
      percentage,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  markAttendance,
  getAttendanceByDate,
  getAttendanceByStudent,
  markBulkAttendance,
  getAttendancePercentageByStudent,
};
