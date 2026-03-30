const express = require('express');
const router = express.Router();
const { addSchedule, getSchedules, deleteSchedule } = require('../controllers/scheduleController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, admin, addSchedule)
  .get(protect, getSchedules);

router.route('/:id')
  .delete(protect, admin, deleteSchedule);

module.exports = router;
