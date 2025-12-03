const User = require('../models/User');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const mongoose = require('mongoose');
const currencyService = require('../utils/currencyService');

// @desc    Show analytics page
// @route   GET /analytics
exports.getAnalytics = async (req, res) => {
  try {
    // Get user
    const user = await User.findById(req.session.userId);

    // Get user's preferred currency
    const preferredCurrency = user.preferredCurrency || 'USD';

    // Get currency information
    const currencies = await currencyService.getActiveCurrencies();
    const userCurrency = currencies.find(c => c.code === preferredCurrency) || { code: 'USD', symbol: '$' };

    // Get filter dates
    const today = new Date();
    let startDate, endDate;

    // Check if filter parameters are provided
    const { dateRange, customStart, customEnd } = req.query;

    if (dateRange === 'custom' && customStart && customEnd) {
      // Custom date range
      startDate = new Date(customStart);
      endDate = new Date(customEnd);
      // Set end date to end of day
      endDate.setHours(23, 59, 59, 999);
    } else {
      // Default or specified date range
      const days = dateRange ? parseInt(dateRange) : 30;
      endDate = today;
      startDate = new Date(today);
      startDate.setDate(today.getDate() - days);
    }

    // Convert userId to ObjectId
    const userObjectId = new mongoose.Types.ObjectId(req.session.userId);

    // Calculate total expenses
    const totalExpenses = await Expense.aggregate([
      {
        $match: {
          user: userObjectId,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    // Calculate expenses by category
    const expensesByCategory = await Expense.aggregate([
      {
        $match: {
          user: userObjectId,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      { $group: { _id: "$category", total: { $sum: "$amount" } } }
    ]);

    // Calculate total income
    const totalIncomeResult = await Income.aggregate([
      {
        $match: {
          user: userObjectId,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const totalIncome = totalIncomeResult.length > 0 ? totalIncomeResult[0].total : 0;

    // Get monthly expenses for trend chart
    const sixMonthsAgo = new Date(today);
    sixMonthsAgo.setMonth(today.getMonth() - 5);
    sixMonthsAgo.setDate(1); // Start from the 1st day of the month

    const monthlyExpenses = await Expense.aggregate([
      {
        $match: {
          user: userObjectId,
          date: { $gte: sixMonthsAgo, $lte: today }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" }
          },
          total: { $sum: "$amount" }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Get monthly income for trend chart
    const monthlyIncome = await Income.aggregate([
      {
        $match: {
          user: userObjectId,
          date: { $gte: sixMonthsAgo, $lte: today }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" }
          },
          total: { $sum: "$amount" }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Get budgets and actual expenses for comparison
    let budgets = await Budget.find({ user: req.session.userId });

    // If no budgets exist, create some sample data for the chart
    if (budgets.length === 0) {
      // Use the expense categories we have to create sample budgets
      const sampleCategories = expensesByCategory.length > 0
        ? expensesByCategory.slice(0, 3).map(cat => cat._id)
        : ['Food', 'Transportation', 'Entertainment'];

      const sampleBudgetData = sampleCategories.map((category, index) => {
        // Find actual expense for this category if it exists
        const actualExpense = expensesByCategory.find(cat => cat._id === category);
        const actualAmount = actualExpense ? actualExpense.total : 0;

        // Set budget amount slightly higher than actual for demonstration
        return {
          category,
          amount: actualAmount > 0 ? actualAmount * 1.2 : (1000 * (index + 1)),
          period: 'monthly',
          startDate: startDate,
          user: req.session.userId
        };
      });

      // Use these sample budgets for the chart (but don't save to database)
      budgets = sampleBudgetData;
    }

    // Calculate actual expenses by budget category
    const budgetCategories = budgets.map(budget => budget.category);

    const budgetVsActual = await Expense.aggregate([
      {
        $match: {
          user: userObjectId,
          category: { $in: budgetCategories },
          date: { $gte: startDate, $lte: endDate }
        }
      },
      { $group: { _id: "$category", actual: { $sum: "$amount" } } }
    ]);

    // Process monthly data for chart
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const lastSixMonths = [];
    const incomeData = [];
    const expenseData = [];

    // Get the last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today);
      d.setMonth(today.getMonth() - i);
      lastSixMonths.push(months[d.getMonth()]);
    }

    // Fill in the data arrays
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today);
      d.setMonth(today.getMonth() - i);
      const year = d.getFullYear();
      const month = d.getMonth() + 1; // MongoDB months are 1-12

      // Find income for this month
      const incomeForMonth = monthlyIncome.find(item =>
        item._id.year === year && item._id.month === month
      );

      // Find expenses for this month
      const expensesForMonth = monthlyExpenses.find(item =>
        item._id.year === year && item._id.month === month
      );

      incomeData.push(incomeForMonth ? incomeForMonth.total : 0);
      expenseData.push(expensesForMonth ? expensesForMonth.total : 0);
    }

    // Process budget vs actual data
    const budgetLabels = [];
    const budgetAmounts = [];
    const actualAmounts = [];

    budgets.forEach(budget => {
      budgetLabels.push(budget.category);
      budgetAmounts.push(budget.amount);

      // Find actual expense for this category
      const actual = budgetVsActual.find(item => item._id === budget.category);
      actualAmounts.push(actual ? actual.actual : 0);
    });

    res.render('analytics', {
      title: 'Analytics | Budget Buddy',
      userName: `${user.firstName} ${user.lastName}`,
      userCurrency,
      totalExpenses: totalExpenses.length > 0 ? totalExpenses[0].total : 0,
      totalIncome,
      expensesByCategory,
      chartData: {
        months: lastSixMonths,
        incomeData,
        expenseData,
        budgetLabels,
        budgetAmounts,
        actualAmounts
      },
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      dateRange: req.query.dateRange || '30',
      currentPath: '/analytics'
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};
