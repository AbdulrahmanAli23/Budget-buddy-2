const Expense = require('../models/Expense');
const { validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');
const { analyzeInvoiceImage } = require('../utils/geminiService');
const currencyService = require('../utils/currencyService');
const Income = require('../models/Income');

// @desc    Get all expenses for a user
// @route   GET /expenses
exports.getExpenses = async (req, res) => {
  try {
    // Get user information
    const User = require('../models/User');
    const user = await User.findById(req.session.userId);

    // Get user's preferred currency
    const preferredCurrency = user.preferredCurrency || 'USD';

    // Get currency information
    const currencies = await currencyService.getActiveCurrencies();
    const userCurrency = currencies.find(c => c.code === preferredCurrency) || { code: 'USD', symbol: '$' };

    // Get all expenses for the user
    const expenses = await Expense.find({ user: req.session.userId }).sort({ date: -1 });

    // Get total expenses by category for the current month
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);

    const nextMonth = new Date(currentMonth);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    // Get expenses for the current month
    const currentMonthExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= currentMonth && expenseDate < nextMonth;
    });

    // Calculate total expenses for the current month
    const totalMonthlyExpenses = currentMonthExpenses.reduce((total, expense) => total + expense.amount, 0);

    // Get unique categories
    const uniqueCategories = [...new Set(expenses.map(expense => expense.category))];

    res.render('expenses-new', {
      title: 'My Expenses | Budget Buddy',
      expenses,
      userName: user ? `${user.firstName} ${user.lastName}` : '',
      currentPath: '/expenses',
      totalMonthlyExpenses,
      uniqueCategories,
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

// @desc    Show add expense form
// @route   GET /expenses/add
exports.getAddExpense = async (req, res) => {
  try {
    // Get user information
    const User = require('../models/User');
    const user = await User.findById(req.session.userId);

    res.render('add-expense', {
      title: 'Add Expense',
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

// @desc    Process add expense form
// @route   POST /expenses/add
exports.postAddExpense = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Check if it's an API request
    if (req.xhr || req.headers.accept.indexOf('json') > -1) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return res.status(400).render('add-expense', {
      title: 'Add Expense',
      errors: errors.array(),
      expense: req.body
    });
  }

  try {
    const { description, amount, category, date, paymentMethod, currency, voiceSource } = req.body;

    const image = req.file ? req.file.filename : '';
    const expense = await Expense.create({
      user: req.session.userId,
      description,
      amount,
      amountInBaseCurrency: amount,
      category,
      date: date || Date.now(),
      paymentMethod: paymentMethod || 'cash',
      currency: currency || 'USD',
      image,
      voiceSource: voiceSource || null
    });

    // Check budget and create notifications if needed
    const { checkBudgetAndNotify } = require('../utils/budgetNotifications');
    await checkBudgetAndNotify(req.session.userId, category, amount);

    // Check if it's an AJAX request
    if (req.xhr || req.headers.accept.indexOf('json') > -1) {
      return res.status(201).json({
        success: true,
        message: 'Expense added successfully',
        expense
      });
    }

    // For regular form submissions, redirect to expenses page
    return res.redirect('/expenses');
  } catch (err) {
    console.error(err);

    // Check if it's an API request
    if (req.xhr || req.headers.accept.indexOf('json') > -1) {
      return res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }

    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Show edit expense form
// @route   GET /expenses/edit/:id
exports.getEditExpense = async (req, res) => {
  try {
    // Get user information
    const User = require('../models/User');
    const user = await User.findById(req.session.userId);

    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.session.userId
    });

    if (!expense) {
      return res.status(404).render('error', {
        title: 'Not Found',
        message: 'Expense not found'
      });
    }

    res.render('edit-expense', {
      title: 'Edit Expense',
      expense,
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

// @desc    Process edit expense form
// @route   PUT /expenses/edit/:id
exports.putEditExpense = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render('edit-expense', {
      title: 'Edit Expense',
      errors: errors.array(),
      expense: { ...req.body, _id: req.params.id }
    });
  }

  try {
    const { description, amount, category, date, paymentMethod } = req.body;

    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.session.userId
    });

    if (!expense) {
      return res.status(404).render('error', {
        title: 'Not Found',
        message: 'Expense not found'
      });
    }

    // Update expense
    expense.description = description;
    expense.amount = amount;
    expense.category = category;
    expense.date = date || expense.date;
    expense.paymentMethod = paymentMethod;
    if (req.file) {
      expense.image = req.file.filename;
    }

    await expense.save();

    res.redirect('/expenses');
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Delete expense
// @route   DELETE /expenses/:id
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.session.userId
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    // حذف صورة الفاتورة من uploads إذا كانت موجودة
    if (expense.image) {
      const imagePath = path.join(__dirname, '../uploads', expense.image);
      fs.unlink(imagePath, (err) => {
        if (err && err.code !== 'ENOENT') {
          console.error('Error deleting invoice image:', err);
        }
      });
    }

    await Expense.deleteOne({ _id: expense._id });

    res.json({
      success: true,
      message: 'Expense removed'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Analyze invoice image using Gemini API
// @route   POST /expenses/analyze-image
exports.analyzeImage = async (req, res) => {
  try {
    console.log('Received image analysis request');

    // Check if image was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file uploaded'
      });
    }

    console.log('Image uploaded:', req.file.filename);

    // Get the full path to the uploaded image
    const imagePath = path.join(__dirname, '../uploads', req.file.filename);

    // Analyze the image using Gemini API
    const extractedData = await analyzeInvoiceImage(imagePath);

    console.log('Image analysis completed successfully');

    // Return the extracted data
    return res.status(200).json({
      success: true,
      message: 'Image analyzed successfully',
      data: extractedData
    });

  } catch (error) {
    console.error('Error analyzing image:', error);

    // Clean up uploaded file if analysis failed
    if (req.file) {
      const imagePath = path.join(__dirname, '../uploads', req.file.filename);
      fs.unlink(imagePath, (err) => {
        if (err && err.code !== 'ENOENT') {
          console.error('Error deleting uploaded image:', err);
        }
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || 'Error analyzing image',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// @desc    Show voice input page
// @route   GET /expenses/voice
exports.getVoiceInput = async (req, res) => {
  try {
    // Get user information
    const User = require('../models/User');
    const user = await User.findById(req.session.userId);

    // Get user's preferred currency
    const preferredCurrency = user.preferredCurrency || 'USD';

    // Get currency information
    const currencies = await currencyService.getActiveCurrencies();
    const userCurrency = currencies.find(c => c.code === preferredCurrency) || { code: 'USD', symbol: '$' };

    // Get recent expenses for the user (last 5)
    const expenses = await Expense.find({ user: req.session.userId })
      .sort({ date: -1 })
      .limit(5);

    // Get voice transactions (expenses and income with voiceSource field)
    const voiceTransactions = await Promise.all([
      Expense.find({
        user: req.session.userId,
        voiceSource: { $exists: true, $ne: null }
      }).sort({ date: -1 }),
      Income.find({
        user: req.session.userId,
        voiceSource: { $exists: true, $ne: null }
      }).sort({ date: -1 })
    ]);

    const voiceExpenses = voiceTransactions[0];
    const voiceIncome = voiceTransactions[1];

    // Get total expenses by category for the current month
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);

    const nextMonth = new Date(currentMonth);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    // Get expenses for the current month
    const currentMonthExpenses = await Expense.find({
      user: req.session.userId,
      date: {
        $gte: currentMonth,
        $lt: nextMonth
      }
    });

    // Calculate total expenses for the current month
    const totalMonthlyExpenses = currentMonthExpenses.reduce((total, expense) => total + expense.amount, 0);

    // Get unique categories
    const allExpenses = await Expense.find({ user: req.session.userId });
    const uniqueCategories = [...new Set(allExpenses.map(expense => expense.category))];

    res.render('voice-input', {
      title: 'Voice Input | Budget Buddy',
      expenses,
      voiceExpenses,
      voiceIncome,
      userName: user ? `${user.firstName} ${user.lastName}` : '',
      currentPath: '/expenses/voice',
      totalMonthlyExpenses,
      uniqueCategories,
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

// @desc    Get voice transactions
// @route   GET /expenses/voice/transactions
exports.getVoiceTransactions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get all voice transactions (expenses and income) together
    const allVoiceTransactions = await Promise.all([
      Expense.find({
        user: req.session.userId,
        voiceSource: { $exists: true, $ne: null }
      }).sort({ date: -1 }),
      Income.find({
        user: req.session.userId,
        voiceSource: { $exists: true, $ne: null }
      }).sort({ date: -1 })
    ]);

    // Combine and sort all transactions
    const combinedTransactions = [
      ...allVoiceTransactions[0].map(expense => ({
        ...expense.toObject(),
        type: 'expense',
        transactionType: 'expense'
      })),
      ...allVoiceTransactions[1].map(income => ({
        ...income.toObject(),
        type: 'income',
        transactionType: 'income'
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    // Get total count
    const totalTransactions = combinedTransactions.length;

    // Apply pagination to the combined results
    const paginatedTransactions = combinedTransactions.slice(skip, skip + limit);

    // Calculate pagination info
    const totalPages = Math.ceil(totalTransactions / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      success: true,
      transactions: paginatedTransactions,
      pagination: {
        currentPage: page,
        totalPages,
        totalTransactions,
        hasNextPage,
        hasPrevPage,
        limit
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
