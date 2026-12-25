const express = require('express');
const router = express.Router();
const { toggleLike, toggleFollow } = require('../controllers/interaction.controller');
const { protect } = require('../middlewares/auth.middleware');

router.post('/requests/:requestId/like', protect, toggleLike);
router.post('/users/:userId/follow', protect, toggleFollow);


module.exports = router;