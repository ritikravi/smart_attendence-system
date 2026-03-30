const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Fees = require('../models/Fees');

const getDashboardAnalytics = async (req, res) => {
  try {
    const [totalStudents, totalAttendance, presentAttendance, feesSummary] = await Promise.all([
      Student.countDocuments({}),
      Attendance.countDocuments({}),
      Attendance.countDocuments({ status: 'present' }),
      Fees.aggregate([
        {
          $group: {
            _id: null,
            totalFeesAmount: { $sum: '$totalAmount' },
            totalPaidAmount: { $sum: '$paidAmount' },
          },
        },
      ]),
    ]);

    const attendancePercentage = totalAttendance > 0
      ? Number(((presentAttendance / totalAttendance) * 100).toFixed(2))
      : 0;

    const totalFeesAmount = feesSummary[0]?.totalFeesAmount || 0;
    const totalPaidAmount = feesSummary[0]?.totalPaidAmount || 0;
    const totalDueAmount = Math.max(0, totalFeesAmount - totalPaidAmount);

    return res.status(200).json({
      totalStudents,
      attendance: {
        totalRecords: totalAttendance,
        presentRecords: presentAttendance,
        percentage: attendancePercentage,
      },
      fees: {
        totalAmount: totalFeesAmount,
        paidAmount: totalPaidAmount,
        dueAmount: totalDueAmount,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardAnalytics };
