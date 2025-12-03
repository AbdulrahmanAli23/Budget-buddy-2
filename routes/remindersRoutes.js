const express = require('express');
const router = express.Router();
const { ensureAuth } = require('../middleware/auth');
const { getReminders } = require('../controllers/remindersController');

// @desc    Show reminders page
// @route   GET /reminders
router.get('/', ensureAuth, getReminders);

module.exports = router;
