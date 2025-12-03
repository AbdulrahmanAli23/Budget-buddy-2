const express = require('express');
const router = express.Router();
const { ensureAuth } = require('../middleware/auth');
const challengeController = require('../controllers/challengeController');

// عرض صفحة التحديات
router.get('/', ensureAuth, challengeController.getChallenges);

// إضافة تحدي جديد
router.post('/', ensureAuth, challengeController.createChallenge);

// تحديث التقدم في التحدي
router.post('/:id/progress', ensureAuth, challengeController.updateProgress);

// إنهاء التحدي يدويًا
router.post('/:id/finish', ensureAuth, challengeController.finishChallenge);

module.exports = router; 