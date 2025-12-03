const Budget = require('../models/Budget');
const BudgetNotification = require('../models/BudgetNotification');
const Expense = require('../models/Expense');
const mongoose = require('mongoose');

/**
 * Check budget usage and create notifications if needed
 * @param {string} userId - User ID
 * @param {string} category - Expense category
 * @param {number} expenseAmount - New expense amount
 */
async function checkBudgetAndNotify(userId, category, expenseAmount) {
  try {
    // Find active budgets for this category
    const now = new Date();
    const budgets = await Budget.find({
      user: userId,
      category: category,
      $or: [
        { endDate: null },
        { endDate: { $gte: now } }
      ]
    });

    for (const budget of budgets) {
      await checkSingleBudget(budget, userId);
    }
  } catch (error) {
    console.error('Error checking budget notifications:', error);
  }
}

/**
 * Check a single budget and create notifications if needed
 * @param {Object} budget - Budget object
 * @param {string} userId - User ID
 */
async function checkSingleBudget(budget, userId) {
  try {
    // Calculate date range for budget period
    let startDate, endDate;
    const now = new Date();

    switch (budget.period) {
      case 'daily':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 1);
        break;
      case 'weekly':
        const dayOfWeek = now.getDay();
        startDate = new Date(now);
        startDate.setDate(now.getDate() - dayOfWeek);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 7);
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear() + 1, 0, 1);
        break;
      default:
        startDate = budget.startDate || new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = budget.endDate || new Date(now.getFullYear(), now.getMonth() + 1, 1);
    }

    // Get total expenses for this budget's category within the date range
    const expenses = await Expense.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          category: budget.category,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" }
        }
      }
    ]);

    const currentUsage = expenses.length > 0 ? expenses[0].total : 0;
    const usagePercentage = (currentUsage / budget.amount) * 100;

    // Check for 50% threshold
    if (usagePercentage >= 50 && !budget.notifications.fiftyPercent) {
      await createBudgetNotification(
        userId,
        budget._id,
        'warning',
        usagePercentage,
        currentUsage,
        budget.amount,
        `You've used ${usagePercentage.toFixed(1)}% of your "${budget.name}" budget`
      );

      // Update budget to mark 50% notification as sent
      await Budget.findByIdAndUpdate(budget._id, {
        'notifications.fiftyPercent': true
      });
    }

    // Check for 100% threshold
    if (usagePercentage >= 100 && !budget.notifications.hundredPercent) {
      await createBudgetNotification(
        userId,
        budget._id,
        'exceeded',
        usagePercentage,
        currentUsage,
        budget.amount,
        `You've exceeded your "${budget.name}" budget by $${(currentUsage - budget.amount).toFixed(2)}`
      );

      // Update budget to mark 100% notification as sent
      await Budget.findByIdAndUpdate(budget._id, {
        'notifications.hundredPercent': true
      });
    }
  } catch (error) {
    console.error('Error checking single budget:', error);
  }
}

/**
 * Create a budget notification
 * @param {string} userId - User ID
 * @param {string} budgetId - Budget ID
 * @param {string} type - Notification type ('warning' or 'exceeded')
 * @param {number} percentage - Usage percentage
 * @param {number} currentAmount - Current spent amount
 * @param {number} budgetAmount - Budget amount
 * @param {string} message - Notification message
 */
async function createBudgetNotification(userId, budgetId, type, percentage, currentAmount, budgetAmount, message) {
  try {
    await BudgetNotification.create({
      user: userId,
      budget: budgetId,
      type,
      percentage,
      currentAmount,
      budgetAmount,
      message
    });

    console.log(`Budget notification created for user ${userId}: ${message}`);
  } catch (error) {
    console.error('Error creating budget notification:', error);
  }
}

/**
 * Get budget notifications for a user
 * @param {string} userId - User ID
 * @param {number} limit - Number of notifications to return
 * @param {number} skip - Number of notifications to skip
 */
async function getBudgetNotifications(userId, limit = 10, skip = 0) {
  try {
    const notifications = await BudgetNotification.find({ user: userId })
      .populate('budget', 'name category')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    return notifications;
  } catch (error) {
    console.error('Error getting budget notifications:', error);
    return [];
  }
}

/**
 * Mark budget notifications as read
 * @param {string} userId - User ID
 * @param {Array} notificationIds - Array of notification IDs
 */
async function markBudgetNotificationsAsRead(userId, notificationIds) {
  try {
    await BudgetNotification.updateMany(
      {
        user: userId,
        _id: { $in: notificationIds }
      },
      { isRead: true }
    );
  } catch (error) {
    console.error('Error marking budget notifications as read:', error);
  }
}

/**
 * Get unread budget notification count
 * @param {string} userId - User ID
 */
async function getUnreadBudgetNotificationCount(userId) {
  try {
    const count = await BudgetNotification.countDocuments({
      user: userId,
      isRead: false
    });
    return count;
  } catch (error) {
    console.error('Error getting unread budget notification count:', error);
    return 0;
  }
}

/**
 * Reset budget notifications for a new period
 * @param {string} budgetId - Budget ID
 */
async function resetBudgetNotifications(budgetId) {
  try {
    await Budget.findByIdAndUpdate(budgetId, {
      'notifications.fiftyPercent': false,
      'notifications.hundredPercent': false
    });
  } catch (error) {
    console.error('Error resetting budget notifications:', error);
  }
}

module.exports = {
  checkBudgetAndNotify,
  checkSingleBudget,
  createBudgetNotification,
  getBudgetNotifications,
  markBudgetNotificationsAsRead,
  getUnreadBudgetNotificationCount,
  resetBudgetNotifications
};
