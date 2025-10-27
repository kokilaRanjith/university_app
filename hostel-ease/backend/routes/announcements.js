const express = require('express');
const {
  createAnnouncement,
  getAllAnnouncements,
  getAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  toggleAnnouncementStatus
} = require('../controllers/announcementController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router
  .route('/')
  .post(protect, authorize('admin'), createAnnouncement)
  .get(protect, getAllAnnouncements);

router
  .route('/:id')
  .get(protect, getAnnouncement)
  .put(protect, authorize('admin'), updateAnnouncement)
  .delete(protect, authorize('admin'), deleteAnnouncement);

router
  .route('/:id/toggle')
  .patch(protect, authorize('admin'), toggleAnnouncementStatus);

module.exports = router;
