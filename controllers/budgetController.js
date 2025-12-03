const Budget = require('../models/Budget');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const BudgetNotification = require('../models/BudgetNotification');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const {
  getBudgetNotifications,
  markBudgetNotificationsAsRead,
  getUnreadBudgetNotificationCount
} = require('../utils/budgetNotifications');
const currencyService = require('../utils/currencyService');

// @desc    Get all budgets for a user
// @route   GET /budget
exports.getBudgets = async (req, res) => {
  try {
    // Get user information
    const User = require('../models/User');
    const user = await User.findById(req.session.userId);

    // Get all budgets
    const budgets = await Budget.find({ user: req.session.userId }).sort({ createdAt: -1 });

    // Get current date
    const now = new Date();

    // Calculate usage for each budget
    const budgetsWithUsage = await Promise.all(budgets.map(async (budget) => {
      let startDate, endDate;

      // Calculate date range based on budget period
      switch (budget.period) {
        case 'daily':
          startDate = new Date(now.setHours(0, 0, 0, 0));
          endDate = new Date(now.setHours(23, 59, 59, 999));
          break;
        case 'weekly':
          startDate = new Date(now.setDate(now.getDate() - now.getDay()));
          endDate = new Date(now.setDate(now.getDate() + 6));
          break;
        case 'monthly':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          break;
        case 'yearly':
          startDate = new Date(now.getFullYear(), 0, 1);
          endDate = new Date(now.getFullYear(), 11, 31);
          break;
        default:
          startDate = new Date(now.setHours(0, 0, 0, 0));
          endDate = new Date(now.setHours(23, 59, 59, 999));
      }

      // Get expenses for this budget's category within the date range
      const expenses = await Expense.aggregate([
        {
          $match: {
            user: new mongoose.Types.ObjectId(req.session.userId),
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

      // Calculate usage
      const usage = expenses.length > 0 ? expenses[0].total : 0;

      return {
        ...budget.toObject(),
        usage
      };
    }));

    // Get user's preferred currency object
    let userCurrency = { symbol: '$', code: 'USD', name: 'US Dollar' };
    if (user && user.preferredCurrency) {
      const Currency = require('../models/Currency');
      const currencyObj = await Currency.findOne({ code: user.preferredCurrency });
      if (currencyObj) {
        userCurrency = { symbol: currencyObj.symbol, code: currencyObj.code, name: currencyObj.name };
      }
    }

    res.render('budgets', {
      title: 'My Budgets',
      budgets: budgetsWithUsage,
      userName: user ? `${user.firstName} ${user.lastName}` : '',
      currentPath: '/budget',
      userCurrency
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Show add budget form
// @route   GET /budget/add
exports.getAddBudget = async (req, res) => {
  try {
    // Get user information
    const User = require('../models/User');
    const user = await User.findById(req.session.userId);

    res.render('add-budget', {
      title: 'Add Budget',
      userName: user ? `${user.firstName} ${user.lastName}` : ''
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Process add budget form
// @route   POST /budget/add
exports.postAddBudget = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render('add-budget', {
      title: 'Add Budget',
      errors: errors.array(),
      budget: req.body
    });
  }

  try {
    const { name, amount, period, category, startDate, endDate } = req.body;

    await Budget.create({
      user: req.session.userId,
      name,
      amount,
      period,
      category,
      startDate: startDate || Date.now(),
      endDate: endDate || null
    });

    res.redirect('/budget');
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Show edit budget form
// @route   GET /budget/edit/:id
exports.getEditBudget = async (req, res) => {
  try {
    // Get user information
    const User = require('../models/User');
    const user = await User.findById(req.session.userId);

    const budget = await Budget.findOne({
      _id: req.params.id,
      user: req.session.userId
    });

    if (!budget) {
      return res.status(404).render('error', {
        title: 'Not Found',
        message: 'Budget not found'
      });
    }

    res.render('edit-budget', {
      title: 'Edit Budget',
      budget,
      userName: user ? `${user.firstName} ${user.lastName}` : ''
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Process edit budget form
// @route   PUT /budget/edit/:id
exports.putEditBudget = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render('edit-budget', {
      title: 'Edit Budget',
      errors: errors.array(),
      budget: { ...req.body, _id: req.params.id }
    });
  }

  try {
    const { name, amount, period, category, startDate, endDate } = req.body;

    const budget = await Budget.findOne({
      _id: req.params.id,
      user: req.session.userId
    });

    if (!budget) {
      return res.status(404).render('error', {
        title: 'Not Found',
        message: 'Budget not found'
      });
    }

    // Update budget
    budget.name = name;
    budget.amount = amount;
    budget.period = period;
    budget.category = category;
    budget.startDate = startDate || budget.startDate;
    budget.endDate = endDate || budget.endDate;

    await budget.save();

    res.redirect('/budget');
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Delete budget
// @route   DELETE /budget/:id
exports.deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      user: req.session.userId
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    await Budget.deleteOne({ _id: budget._id });

    res.json({
      success: true,
      message: 'Budget removed'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Add income
// @route   POST /budget/add-income
exports.addIncome = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  try {
    const { description, amount, category, date, currency, amountInBaseCurrency, voiceSource } = req.body;

    // Create new income record
    const income = await Income.create({
      user: req.session.userId,
      description,
      amount,
      category,
      currency: currency || 'USD',
      amountInBaseCurrency: amountInBaseCurrency || amount,
      date: date || Date.now(),
      voiceSource: voiceSource || null
    });

    return res.status(201).json({
      success: true,
      message: 'Income added successfully',
      income
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get budget notifications
// @route   GET /budget/notifications
exports.getBudgetNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const notifications = await getBudgetNotifications(
      req.session.userId,
      parseInt(limit),
      parseInt(skip)
    );

    const unreadCount = await getUnreadBudgetNotificationCount(req.session.userId);

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount,
      hasMore: notifications.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Error getting budget notifications:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting budget notifications'
    });
  }
};

// @desc    Mark budget notifications as read
// @route   POST /budget/notifications/mark-read
exports.markBudgetNotificationsAsRead = async (req, res) => {
  try {
    const { notificationIds } = req.body;

    if (!notificationIds || !Array.isArray(notificationIds)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notification IDs'
      });
    }

    await markBudgetNotificationsAsRead(req.session.userId, notificationIds);

    return res.status(200).json({
      success: true,
      message: 'Notifications marked as read'
    });
  } catch (error) {
    console.error('Error marking budget notifications as read:', error);
    return res.status(500).json({
      success: false,
      message: 'Error marking notifications as read'
    });
  }
};

// @desc    Delete income
// @route   DELETE /budget/income/:id
exports.deleteIncome = async (req, res) => {
  try {
    const income = await Income.findOne({
      _id: req.params.id,
      user: req.session.userId
    });

    if (!income) {
      return res.status(404).json({
        success: false,
        message: 'Income not found'
      });
    }

    await Income.deleteOne({ _id: income._id });

    res.json({
      success: true,
      message: 'Income removed'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
