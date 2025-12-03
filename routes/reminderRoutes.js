const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminderController');
const { ensureAuth } = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(ensureAuth);

// @desc    Show reminders page
// @route   GET /reminders
router.get('/', reminderController.getReminders);

// @desc    Add new reminder
// @route   POST /reminders/add
router.post('/add', reminderController.addReminder);

// @desc    Get reminder notifications
// @route   GET /reminders/notifications
router.get('/notifications', reminderController.getNotifications);

// @desc    Send daily reminder digest
// @route   GET /reminders/send-digest
router.get('/send-digest', reminderController.sendDailyDigest);

// @desc    Mark reminder as paid
// @route   PUT /reminders/:id/paid
router.put('/:id/paid', reminderController.markAsPaid);

// @desc    Snooze reminder
// @route   PUT /reminders/:id/snooze
router.put('/:id/snooze', reminderController.snoozeReminder);

// @desc    Get reminder by ID
// @route   GET /reminders/:id
router.get('/:id', reminderController.getReminderById);

// @desc    Update reminder
// @route   PUT /reminders/:id
router.put('/:id', reminderController.updateReminder);

// @desc    Delete reminder
// @route   DELETE /reminders/:id
router.delete('/:id', reminderController.deleteReminder);

module.exports = router;
