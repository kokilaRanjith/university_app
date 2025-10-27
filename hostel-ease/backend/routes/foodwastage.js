const express = require('express');
const {
  createFoodWastage,
  getAllFoodWastage,
  getFoodWastageStats,
  predictFoodWastage,
  updateFoodWastage,
  deleteFoodWastage,
  uploadTrainingData,
  getTrainingStats
} = require('../controllers/foodWastageController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../config/multer');

const router = express.Router();

router
  .route('/')
  .post(protect, authorize('admin'), createFoodWastage)
  .get(protect, authorize('admin'), getAllFoodWastage);

router
  .route('/stats')
  .get(protect, authorize('admin'), getFoodWastageStats);

router
  .route('/training-stats')
  .get(protect, authorize('admin'), getTrainingStats);

router
  .route('/upload-csv')
  .post(protect, authorize('admin'), upload.single('file'), uploadTrainingData);

router
  .route('/predict')
  .post(protect, authorize('admin'), predictFoodWastage);

router
  .route('/:id')
  .put(protect, authorize('admin'), updateFoodWastage)
  .delete(protect, authorize('admin'), deleteFoodWastage);

module.exports = router;
