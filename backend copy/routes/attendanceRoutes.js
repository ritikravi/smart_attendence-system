const express = require('express');
const router = express.Router();
const {
  markAttendance,
  getAttendanceByDate,
  getAttendanceByStudent,
  markBulkAttendance,
  getAttendancePercentageByStudent,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .post(protect, authorize('admin', 'teacher'), markAttendance)
  .get(protect, authorize('admin', 'teacher'), getAttendanceByDate);

router.post('/bulk', protect, authorize('admin', 'teacher'), markBulkAttendance);

router.get('/student/:id', protect, authorize('admin', 'teacher', 'student'), getAttendanceByStudent);
router.get('/student/:id/percentage', protect, authorize('admin', 'teacher', 'student'), getAttendancePercentageByStudent);

module.exports = router;
