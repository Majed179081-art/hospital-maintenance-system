const express = require('express');
const router = express.Router();
const { uploadEquipmentImage } = require('../controllers/upload.controller');
const { protect } = require('../middlewares/auth.middleware');

router.post('/equipment', protect, uploadEquipmentImage);

module.exports = router;