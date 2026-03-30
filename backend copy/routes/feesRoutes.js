const express = require('express');
const router = express.Router();
const { addFees, payFees, getFees, getMyFees } = require('../controllers/feesController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(protect, authorize('admin'), getFees)
  .post(protect, authorize('admin'), addFees);

router.get('/my', protect, authorize('student'), getMyFees);
router.patch('/:id/pay', protect, authorize('admin'), payFees);

module.exports = router;
