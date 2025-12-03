const express = require('express');
const router = express.Router();
const { ensureAuth } = require('../middleware/auth');
const { analyzeSpeech, saveTransactions } = require('../controllers/speechController');

// Custom API authentication middleware
const ensureApiAuth = async (req, res, next) => {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }

    try {
        const User = require('../models/User');
        const user = await User.findById(req.session.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        req.user = user;
        next();
    } catch (err) {
        console.error('Error in ensureApiAuth:', err);
        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Analyze speech text and extract transactions
// @route   POST /api/analyze-speech
router.post('/analyze-speech', ensureApiAuth, analyzeSpeech);

// @desc    Save parsed transactions
// @route   POST /api/save-transactions
router.post('/save-transactions', ensureApiAuth, saveTransactions);

module.exports = router; 