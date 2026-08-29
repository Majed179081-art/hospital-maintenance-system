const express = require('express');
const router = express.Router();
const {
  getMaintenanceRequestWithDetails,
  getAllMaintenanceRequestsWithComments,
  createMaintenanceRequest,
  addComment,
  updateRequestStatus,
} = require('../controllers/maintenanceRequest.controller');
const { protect } = require('../middlewares/auth.middleware');
router.get('/requests', protect, getAllMaintenanceRequestsWithComments);
router.get('/requests/:id', protect, getMaintenanceRequestWithDetails);
router.post('/requests', protect, createMaintenanceRequest);
router.post('/requests/:requestId/comments', protect, addComment);
router.put('/requests/:id/status', protect, updateRequestStatus);

module.exports = router;