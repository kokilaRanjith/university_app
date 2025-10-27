const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  exportStudents,
  exportAttendance,
  exportOrders,
  exportFeedback,
  exportComprehensiveReport
} = require('../controllers/exportController');

router.route('/students')
  .get(protect, authorize('admin'), exportStudents);

router.route('/attendance')
  .get(protect, authorize('admin'), exportAttendance);

router.route('/orders')
  .get(protect, authorize('admin'), exportOrders);

router.route('/feedback')
  .get(protect, authorize('admin'), exportFeedback);

router.route('/comprehensive')
  .get(protect, authorize('admin'), exportComprehensiveReport);

module.exports = router;
