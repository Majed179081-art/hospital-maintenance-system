const express = require('express');
const router = express.Router();
const { getNewsFeed } = require('../controllers/newsFeed.controller');
const { protect } = require('../middlewares/auth.middleware');

router.get('/', protect, getNewsFeed);

module.exports = router;