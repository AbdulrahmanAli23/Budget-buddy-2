const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notificationsController');

router.get('/vapidPublicKey', notificationsController.getVapidPublicKey);
router.post('/subscribe', notificationsController.subscribe);
router.post('/send-test', notificationsController.sendTestNotification);

module.exports = router; 