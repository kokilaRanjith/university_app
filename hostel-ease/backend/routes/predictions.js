const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  savePrediction,
  getPredictionHistory,
  getPrediction,
  validatePrediction,
  getPredictionStats,
  cleanupOldPredictions
} = require('../controllers/predictionHistoryController');

router.route('/')
  .get(protect, authorize('admin'), getPredictionHistory)
  .post(protect, authorize('admin'), savePrediction);

router.route('/stats')
  .get(protect, authorize('admin'), getPredictionStats);

router.route('/cleanup')
  .delete(protect, authorize('admin'), cleanupOldPredictions);

router.route('/:id')
  .get(protect, authorize('admin'), getPrediction);

router.route('/:id/validate')
  .put(protect, authorize('admin'), validatePrediction);

module.exports = router;
