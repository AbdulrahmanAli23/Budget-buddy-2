const User = require('../models/User');
const Reminder = require('../models/Reminder');
const mongoose = require('mongoose');
const { sendReminderEmail, sendDailyReminderDigest } = require('../utils/emailService');
const { getBudgetNotifications, getUnreadBudgetNotificationCount } = require('../utils/budgetNotifications');
const currencyService = require('../utils/currencyService');

// @desc    Show reminders page
// @route   GET /reminders
exports.getReminders = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.redirect('/auth/login');
    }

    // Get user's preferred currency
    const preferredCurrency = user.preferredCurrency || 'USD';

    // Get currency information
    const currencies = await currencyService.getActiveCurrencies();
    const userCurrency = currencies.find(c => c.code === preferredCurrency) || { code: 'USD', symbol: '$' };

    // Get filter parameter
    const filter = req.query.filter || 'all';

    // Prepare filter conditions
    let filterCondition = { user: new mongoose.Types.ObjectId(req.session.userId) };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const weekLater = new Date(today);
    weekLater.setDate(weekLater.getDate() + 7);

    const monthLater = new Date(today);
    monthLater.setMonth(monthLater.getMonth() + 1);

    switch (filter) {
      case 'today':
        filterCondition.dueDate = { $gte: today, $lt: tomorrow };
        break;
      case 'week':
        filterCondition.dueDate = { $gte: today, $lt: weekLater };
        break;
      case 'month':
        filterCondition.dueDate = { $gte: today, $lt: monthLater };
        break;
      case 'overdue':
        filterCondition.dueDate = { $lt: today };
        filterCondition.status = 'pending';
        break;
      // 'all' doesn't need additional conditions
    }

    // Get reminders
    const reminders = await Reminder.find(filterCondition).sort({ dueDate: 1 });

    // Process reminders to add status and relative date
    const processedReminders = reminders.map(reminder => {
      const reminderObj = reminder.toObject();

      // Calculate status
      if (reminder.status === 'completed') {
        reminderObj.statusClass = 'completed';
      } else if (reminder.status === 'snoozed') {
        reminderObj.statusClass = 'upcoming';
      } else if (reminder.dueDate < today) {
        reminderObj.statusClass = 'overdue';
        reminderObj.relativeDate = getRelativeDateString(reminder.dueDate, true);
      } else if (reminder.dueDate.toDateString() === today.toDateString()) {
        reminderObj.statusClass = 'today';
        reminderObj.relativeDate = 'Due today';
      } else {
        reminderObj.statusClass = 'upcoming';
        reminderObj.relativeDate = getRelativeDateString(reminder.dueDate, false);
      }

      return reminderObj;
    });

    res.render('reminders', {
      title: 'Reminders | Budget Buddy',
      userName: `${user.firstName} ${user.lastName}`,
      reminders: processedReminders,
      filter,
      currentPath: '/reminders',
      userCurrency
    });
  } catch (error) {
    console.error('Error getting reminders:', error);
    res.status(500).render('error', {
      message: 'Error getting reminders',
      error
    });
  }
};

// @desc    Add new reminder
// @route   POST /reminders/add
exports.addReminder = async (req, res) => {
  try {
    const {
      title,
      amount,
      category,
      dueDate,
      dueTime,
      repeat,
      notes,
      emailNotification,
      pushNotification
    } = req.body;

    // Create new reminder
    const reminder = await Reminder.create({
      user: req.session.userId,
      title,
      amount: amount || 0,
      category,
      dueDate,
      dueTime,
      repeat,
      notes,
      emailNotification: emailNotification === 'on',
      pushNotification: pushNotification === 'on'
    });

    // Send email notification if requested
    if (emailNotification === 'on' || emailNotification === true) {
      try {
        // Get user information
        const user = await User.findById(req.session.userId);

        if (user && user.email) {
          await sendReminderEmail(
            user.email,
            `${user.firstName} ${user.lastName}`,
            reminder
          );
          console.log(`Reminder email sent to ${user.email} for reminder: ${reminder.title}`);
        }
      } catch (emailError) {
        console.error('Error sending reminder email:', emailError);
        // Continue even if email fails
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Reminder added successfully',
      reminder
    });
  } catch (error) {
    console.error('Error adding reminder:', error);
    return res.status(500).json({
      success: false,
      message: 'Error adding reminder',
      error: error.message
    });
  }
};

// @desc    Delete reminder
// @route   DELETE /reminders/:id
exports.deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    // Check if the reminder belongs to the user
    if (reminder.user.toString() !== req.session.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    await Reminder.deleteOne({ _id: reminder._id });

    return res.status(200).json({
      success: true,
      message: 'Reminder deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting reminder:', error);
    return res.status(500).json({
      success: false,
      message: 'Error deleting reminder',
      error: error.message
    });
  }
};

// @desc    Mark reminder as paid
// @route   PUT /reminders/:id/paid
exports.markAsPaid = async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    // Check if the reminder belongs to the user
    if (reminder.user.toString() !== req.session.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    reminder.status = 'completed';
    await reminder.save();

    return res.status(200).json({
      success: true,
      message: 'Reminder marked as paid',
      reminder
    });
  } catch (error) {
    console.error('Error marking reminder as paid:', error);
    return res.status(500).json({
      success: false,
      message: 'Error marking reminder as paid',
      error: error.message
    });
  }
};

// @desc    Get reminder by ID
// @route   GET /reminders/:id
exports.getReminderById = async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    // Check if the reminder belongs to the user
    if (reminder.user.toString() !== req.session.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    return res.status(200).json({
      success: true,
      reminder
    });
  } catch (error) {
    console.error('Error getting reminder:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting reminder',
      error: error.message
    });
  }
};

// @desc    Update reminder
// @route   PUT /reminders/:id
exports.updateReminder = async (req, res) => {
  try {
    const {
      title,
      amount,
      category,
      dueDate,
      dueTime,
      repeat,
      notes,
      emailNotification,
      pushNotification
    } = req.body;

    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    // Check if the reminder belongs to the user
    if (reminder.user.toString() !== req.session.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Update reminder
    reminder.title = title;
    reminder.amount = amount || 0;
    reminder.category = category;
    reminder.dueDate = dueDate;
    reminder.dueTime = dueTime;
    reminder.repeat = repeat;
    reminder.notes = notes;
    reminder.emailNotification = emailNotification === 'on' || emailNotification === true;
    reminder.pushNotification = pushNotification === 'on' || pushNotification === true;

    await reminder.save();

    return res.status(200).json({
      success: true,
      message: 'Reminder updated successfully',
      reminder
    });
  } catch (error) {
    console.error('Error updating reminder:', error);
    return res.status(500).json({
      success: false,
      message: 'Error updating reminder',
      error: error.message
    });
  }
};

// @desc    Snooze reminder
// @route   PUT /reminders/:id/snooze
exports.snoozeReminder = async (req, res) => {
  try {
    const { snoozeOption, customDate } = req.body;

    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    // Check if the reminder belongs to the user
    if (reminder.user.toString() !== req.session.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Calculate new due date
    let newDueDate;

    if (snoozeOption === 'custom' && customDate) {
      newDueDate = new Date(customDate);
    } else {
      const days = parseInt(snoozeOption);
      newDueDate = new Date(reminder.dueDate);
      newDueDate.setDate(newDueDate.getDate() + days);
    }

    reminder.dueDate = newDueDate;
    reminder.status = 'snoozed';
    reminder.snoozedUntil = newDueDate;

    await reminder.save();

    return res.status(200).json({
      success: true,
      message: 'Reminder snoozed',
      reminder
    });
  } catch (error) {
    console.error('Error snoozing reminder:', error);
    return res.status(500).json({
      success: false,
      message: 'Error snoozing reminder',
      error: error.message
    });
  }
};

// Helper function to get relative date string
// @desc    Get reminder notifications
// @route   GET /reminders/notifications
exports.getNotifications = async (req, res) => {
  try {
    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get tomorrow's date
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get a week from today
    const weekLater = new Date(today);
    weekLater.setDate(weekLater.getDate() + 7);

    // Find upcoming and overdue reminders
    const reminders = await Reminder.find({
      user: new mongoose.Types.ObjectId(req.session.userId),
      status: { $ne: 'completed' },
      $or: [
        { dueDate: { $lt: today } }, // Overdue
        { dueDate: { $gte: today, $lt: weekLater } } // Due within a week
      ]
    }).sort({ dueDate: 1 }).limit(5);

    // Process reminders to add status and relative date
    const notifications = reminders.map(reminder => {
      const reminderObj = reminder.toObject();

      // Calculate status
      if (reminder.dueDate < today) {
        reminderObj.statusClass = 'overdue';
        reminderObj.relativeDate = getRelativeDateString(reminder.dueDate, true);
      } else if (reminder.dueDate.toDateString() === today.toDateString()) {
        reminderObj.statusClass = 'today';
        reminderObj.relativeDate = 'Due today';
      } else if (reminder.dueDate.toDateString() === tomorrow.toDateString()) {
        reminderObj.statusClass = 'tomorrow';
        reminderObj.relativeDate = 'Due tomorrow';
      } else {
        reminderObj.statusClass = 'upcoming';
        reminderObj.relativeDate = getRelativeDateString(reminder.dueDate, false);
      }

      return reminderObj;
    });

    // Get budget notifications
    const budgetNotifications = await getBudgetNotifications(req.session.userId, 5, 0);
    const budgetNotificationCount = await getUnreadBudgetNotificationCount(req.session.userId);

    // Process budget notifications to match reminder format
    const processedBudgetNotifications = budgetNotifications.map(notification => {
      return {
        _id: notification._id,
        title: notification.message,
        amount: notification.currentAmount,
        category: notification.budget ? notification.budget.category : 'Budget',
        statusClass: notification.type === 'warning' ? 'warning' : 'exceeded',
        relativeDate: getRelativeDateString(notification.createdAt, false),
        type: 'budget',
        percentage: notification.percentage,
        budgetName: notification.budget ? notification.budget.name : 'Unknown Budget'
      };
    });

    // Combine all notifications
    const allNotifications = [...notifications, ...processedBudgetNotifications];

    // Sort by creation date (most recent first)
    allNotifications.sort((a, b) => {
      const dateA = a.createdAt || a.dueDate;
      const dateB = b.createdAt || b.dueDate;
      return new Date(dateB) - new Date(dateA);
    });

    // Limit to 10 total notifications
    const limitedNotifications = allNotifications.slice(0, 10);

    // Count total notifications
    const reminderCount = await Reminder.countDocuments({
      user: new mongoose.Types.ObjectId(req.session.userId),
      status: { $ne: 'completed' },
      $or: [
        { dueDate: { $lt: today } }, // Overdue
        { dueDate: { $gte: today, $lt: weekLater } } // Due within a week
      ]
    });

    const totalCount = reminderCount + budgetNotificationCount;

    return res.status(200).json({
      success: true,
      notifications: limitedNotifications,
      totalCount,
      hasMore: totalCount > limitedNotifications.length
    });
  } catch (error) {
    console.error('Error getting notifications:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting notifications',
      error: error.message
    });
  }
};

// @desc    Send daily reminder digest
// @route   GET /reminders/send-digest
exports.sendDailyDigest = async (req, res) => {
  try {
    // Get user ID from session
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    // Get user information
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get a week from today
    const weekLater = new Date(today);
    weekLater.setDate(weekLater.getDate() + 7);

    // Find upcoming and overdue reminders
    const reminders = await Reminder.find({
      user: userId,
      status: { $ne: 'completed' },
      $or: [
        { dueDate: { $lt: today } }, // Overdue
        { dueDate: { $gte: today, $lt: weekLater } } // Due within a week
      ]
    }).sort({ dueDate: 1 });

    if (reminders.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No reminders to send digest for'
      });
    }

    // Send email digest
    await sendDailyReminderDigest(
      user.email,
      `${user.firstName} ${user.lastName}`,
      reminders
    );

    return res.status(200).json({
      success: true,
      message: 'Daily reminder digest sent successfully',
      count: reminders.length
    });
  } catch (error) {
    console.error('Error sending daily digest:', error);
    return res.status(500).json({
      success: false,
      message: 'Error sending daily digest',
      error: error.message
    });
  }
};

function getRelativeDateString(date, isPast) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffTime = Math.abs(date - today);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    return isPast ? 'Due yesterday' : 'Due tomorrow';
  } else if (diffDays < 7) {
    return isPast ? `Due ${diffDays} days ago` : `Due in ${diffDays} days`;
  } else if (diffDays < 14) {
    return isPast ? 'Due last week' : 'Due next week';
  } else if (diffDays < 30) {
    const weeks = Math.ceil(diffDays / 7);
    return isPast ? `Due ${weeks} weeks ago` : `Due in ${weeks} weeks`;
  } else if (diffDays < 365) {
    const months = Math.ceil(diffDays / 30);
    return isPast ? `Due ${months} months ago` : `Due in ${months} months`;
  } else {
    const years = Math.ceil(diffDays / 365);
    return isPast ? `Due ${years} years ago` : `Due in ${years} years`;
  }
}
