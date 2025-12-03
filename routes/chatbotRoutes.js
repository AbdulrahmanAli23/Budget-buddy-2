const express = require('express');
const router = express.Router();
const { ensureAuth } = require('../middleware/auth');
const { getChatbot, processMessage } = require('../controllers/chatbotController');

// @desc    Show chatbot page
// @route   GET /chatbot
router.get('/', ensureAuth, getChatbot);

// @desc    Process chatbot message
// @route   POST /chatbot/message
// Temporarily removed auth for testing
router.post('/message', processMessage);

module.exports = router;
