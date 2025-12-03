const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { ensureAuth } = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(ensureAuth);

// @desc    Show profile page
// @route   GET /profile
router.get('/', profileController.getProfile);

// @desc    Update profile
// @route   PUT /profile
router.put('/', profileController.updateProfile);

// @desc    Change password
// @route   PUT /profile/password
router.put('/password', profileController.changePassword);

// @desc    Delete account
// @route   DELETE /profile
router.delete('/', profileController.deleteAccount);

// @desc    Update language
// @route   PUT /profile/language
router.put('/language', profileController.updateLanguage);

module.exports = router;
