const User = require('../models/User');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const mongoose = require('mongoose');
const currencyService = require('../utils/currencyService');

// @desc    Show home page
// @route   GET /
exports.getIndex = (req, res) => {
  if (req.session.userId) {
    res.redirect('/dashboard');
  } else {
    res.render('index', {
      title: 'Welcome to Budget Buddy',
      user: false
    });
  }
};

// @desc    Show dashboard
// @route   GET /dashboard
exports.getDashboard = async (req, res) => {
  try {
    // Get user
    const user = await User.findById(req.session.userId);

    // Get user's preferred currency
    const preferredCurrency = user.preferredCurrency || 'USD';

    // Get currency information
    const currencies = await currencyService.getActiveCurrencies();
    const userCurrency = currencies.find(c => c.code === preferredCurrency) || { code: 'USD', symbol: '$' };

    // Get budgets
    const budgets = await Budget.find({ user: req.session.userId }).sort({ createdAt: -1 }).limit(5);

    // Get expenses
    const expenses = await Expense.find({ user: req.session.userId }).sort({ date: -1 }).limit(5);

    // Calculate total expenses
    const totalExpenses = await Expense.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.session.userId) } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    // Calculate expenses by category
    const expensesByCategory = await Expense.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.session.userId) } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } }
    ]);

    // Calculate total income
    const totalIncomeResult = await Income.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.session.userId) } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const totalIncome = totalIncomeResult.length > 0 ? totalIncomeResult[0].total : 0;

    res.render('dashboard-new', {
      title: 'Dashboard | Budget Buddy',
      userName: `${user.firstName} ${user.lastName}`,
      user: {
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        preferredCurrency: preferredCurrency,
        language: user.language
      },
      userCurrency,
      budgets,
      expenses,
      totalExpenses: totalExpenses.length > 0 ? totalExpenses[0].total : 0,
      totalIncome,
      expensesByCategory,
      currentPath: '/dashboard',
      language: user.language
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Show profile page
// @route   GET /profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);

    // جلب العملات
    const currencies = await currencyService.getActiveCurrencies();

    res.render('profile', {
      title: 'My Profile | Budget Buddy',
      userName: `${user.firstName} ${user.lastName}`,
      user,
      currencies,
      currentPath: '/profile',
      language: user.language
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Show get started loading page
// @route   GET /get-started-loading
exports.getStartedLoading = (req, res) => {
  // If user is already logged in, redirect to dashboard
  if (req.session.userId) {
    return res.redirect('/dashboard');
  }

  // Render the loading page
  res.render('get-started-loading', {
    title: 'Getting Started | Budget Buddy',
    user: false
  });
};

// @desc    Show currency settings page
// @route   GET /currency-settings
exports.getCurrencySettings = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);

    // جلب العملات
    const currencies = await currencyService.getActiveCurrencies();

    res.render('currency-settings', {
      title: 'Currency Settings | Budget Buddy',
      userName: `${user.firstName} ${user.lastName}`,
      user,
      currencies,
      currentPath: '/currency-settings'
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};
