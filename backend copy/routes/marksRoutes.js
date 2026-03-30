const express = require('express');
const router = express.Router();
const { addMarks, getMarksByStudent } = require('../controllers/marksController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/', protect, authorize('admin', 'teacher'), addMarks);
router.get('/:studentId', protect, authorize('admin', 'teacher', 'student'), getMarksByStudent);

module.exports = router;
