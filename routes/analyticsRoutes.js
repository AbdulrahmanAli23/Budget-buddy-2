const express = require('express');
const router = express.Router();
const { ensureAuth } = require('../middleware/auth');
const { getAnalytics } = require('../controllers/analyticsController');

// @desc    Show analytics page
// @route   GET /analytics
router.get('/', ensureAuth, getAnalytics);

module.exports = router;
