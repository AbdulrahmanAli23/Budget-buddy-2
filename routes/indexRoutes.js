const express = require('express');
const router = express.Router();
const { ensureAuth } = require('../middleware/auth');
const { getIndex, getDashboard, getProfile, getStartedLoading, getCurrencySettings } = require('../controllers/indexController');

// @desc    Show home page
// @route   GET /
router.get('/', getIndex);

// @desc    Show dashboard
// @route   GET /dashboard
router.get('/dashboard', ensureAuth, getDashboard);

// @desc    Show profile page
// @route   GET /profile
router.get('/profile', ensureAuth, getProfile);

// @desc    Show get started loading page
// @route   GET /get-started-loading
router.get('/get-started-loading', getStartedLoading);

// Currency Settings Page
router.get('/currency-settings', ensureAuth, getCurrencySettings);

// Update preferred currency only
router.put('/profile/currency', ensureAuth, async (req, res) => {
    try {
        const { preferredCurrency } = req.body;

        if (!preferredCurrency) {
            return res.status(400).json({
                success: false,
                message: 'Preferred currency is required'
            });
        }

        // Validate currency exists
        const Currency = require('../models/Currency');
        const currency = await Currency.findOne({ code: preferredCurrency, isActive: true });
        if (!currency) {
            return res.status(400).json({
                success: false,
                message: 'Invalid currency code'
            });
        }

        // Update user's preferred currency only
        const User = require('../models/User');
        await User.findByIdAndUpdate(req.session.userId, { preferredCurrency });

        res.json({
            success: true,
            message: 'Preferred currency updated successfully',
            data: { preferredCurrency }
        });
    } catch (error) {
        console.error('Error updating preferred currency:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating preferred currency'
        });
    }
});

// Health check for PWA
router.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

module.exports = router;
