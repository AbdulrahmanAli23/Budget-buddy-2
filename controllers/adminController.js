const User = require('../models/User');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Reminder = require('../models/Reminder');
const mongoose = require('mongoose');

// @desc    Show admin dashboard
// @route   GET /admin
exports.getDashboard = async (req, res) => {
  try {
    // Get counts
    const userCount = await User.countDocuments();
    const expenseCount = await Expense.countDocuments();
    const budgetCount = await Budget.countDocuments();
    const incomeCount = await Income.countDocuments();
    const reminderCount = await Reminder.countDocuments();

    // Get recent users with verification status
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('firstName lastName email createdAt isVerified isAdmin');

    // Get total expenses and income
    const totalExpenses = await Expense.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const totalIncome = await Income.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    // Get recent activity (expenses and income)
    const recentActivity = await Promise.all([
      Expense.find()
        .sort({ date: -1 })
        .limit(5)
        .populate('user', 'firstName lastName')
        .select('amount category date description user'),
      Income.find()
        .sort({ date: -1 })
        .limit(5)
        .populate('user', 'firstName lastName')
        .select('amount category date description user')
    ]);

    // Combine and sort recent activity
    const combinedActivity = [
      ...recentActivity[0].map(item => ({
        type: 'expense',
        amount: item.amount,
        category: item.category,
        date: item.date,
        description: item.description,
        user: item.user
      })),
      ...recentActivity[1].map(item => ({
        type: 'income',
        amount: item.amount,
        category: item.category,
        date: item.date,
        description: item.description,
        user: item.user
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    // Get user registration stats by month (for chart)
    const today = new Date();
    const sixMonthsAgo = new Date(today);
    sixMonthsAgo.setMonth(today.getMonth() - 5);
    sixMonthsAgo.setDate(1); // Start from the 1st day of the month

    const userRegistrationsByMonth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Get monthly expenses and income for trend chart
    const monthlyExpenses = await Expense.aggregate([
      {
        $match: {
          date: { $gte: sixMonthsAgo }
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

    const monthlyIncome = await Income.aggregate([
      {
        $match: {
          date: { $gte: sixMonthsAgo }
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

    // Process monthly data for chart
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const lastSixMonths = [];
    const incomeData = [];
    const expenseData = [];
    const userRegistrationData = [];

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

      // Find user registrations for this month
      const registrationsForMonth = userRegistrationsByMonth.find(item =>
        item._id.year === year && item._id.month === month
      );

      incomeData.push(incomeForMonth ? incomeForMonth.total : 0);
      expenseData.push(expensesForMonth ? expensesForMonth.total : 0);
      userRegistrationData.push(registrationsForMonth ? registrationsForMonth.count : 0);
    }

    // Get expense stats by category
    const expensesByCategory = await Expense.aggregate([
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } },
      { $limit: 5 }
    ]);

    // Get system alerts/notifications
    const alerts = [];

    // Check for unverified users
    const unverifiedUsersCount = await User.countDocuments({ isVerified: false });
    if (unverifiedUsersCount > 0) {
      alerts.push({
        type: 'warning',
        message: `${unverifiedUsersCount} unverified user${unverifiedUsersCount > 1 ? 's' : ''} pending approval`,
        link: '/admin/users?status=unverified'
      });
    }

    // Check for negative balance users
    const usersWithNegativeBalance = await User.aggregate([
      {
        $lookup: {
          from: 'incomes',
          localField: '_id',
          foreignField: 'user',
          as: 'incomes'
        }
      },
      {
        $lookup: {
          from: 'expenses',
          localField: '_id',
          foreignField: 'user',
          as: 'expenses'
        }
      },
      {
        $addFields: {
          totalIncome: { $sum: '$incomes.amount' },
          totalExpense: { $sum: '$expenses.amount' }
        }
      },
      {
        $match: {
          $expr: { $gt: ['$totalExpense', '$totalIncome'] }
        }
      },
      {
        $count: 'count'
      }
    ]);

    const negativeBalanceCount = usersWithNegativeBalance.length > 0 ? usersWithNegativeBalance[0].count : 0;
    if (negativeBalanceCount > 0) {
      alerts.push({
        type: 'danger',
        message: `${negativeBalanceCount} user${negativeBalanceCount > 1 ? 's' : ''} with negative balance`,
        link: '/admin/analytics'
      });
    }

    // Calculate current balance
    const currentBalance = (totalIncome.length > 0 ? totalIncome[0].total : 0) -
      (totalExpenses.length > 0 ? totalExpenses[0].total : 0);

    res.render('admin/dashboard', {
      title: 'Admin Dashboard | Budget Buddy',
      userCount,
      expenseCount,
      budgetCount,
      incomeCount,
      reminderCount,
      recentUsers,
      recentActivity: combinedActivity,
      totalExpenses: totalExpenses.length > 0 ? totalExpenses[0].total : 0,
      totalIncome: totalIncome.length > 0 ? totalIncome[0].total : 0,
      currentBalance,
      chartData: {
        months: lastSixMonths,
        incomeData,
        expenseData,
        userRegistrationData
      },
      expensesByCategory,
      alerts,
      currentPath: '/admin'
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Show admin analytics
// @route   GET /admin/analytics
exports.getAnalytics = async (req, res) => {
  try {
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

    // Get user registration stats by month
    const userRegistrationsByMonth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(today.getFullYear() - 1, today.getMonth(), 1) }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Get expense stats by category
    const expensesByCategory = await Expense.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate }
        }
      },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } }
    ]);

    // Get income stats by category
    const incomeByCategory = await Income.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate }
        }
      },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } }
    ]);

    // Get monthly expenses and income for trend chart
    const sixMonthsAgo = new Date(today);
    sixMonthsAgo.setMonth(today.getMonth() - 5);
    sixMonthsAgo.setDate(1); // Start from the 1st day of the month

    const monthlyExpenses = await Expense.aggregate([
      {
        $match: {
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

    const monthlyIncome = await Income.aggregate([
      {
        $match: {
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

    // Process monthly data for chart
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const lastSixMonths = [];
    const incomeData = [];
    const expenseData = [];
    const userRegistrationData = [];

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

      // Find user registrations for this month
      const registrationsForMonth = userRegistrationsByMonth.find(item =>
        item._id.year === year && item._id.month === month
      );

      incomeData.push(incomeForMonth ? incomeForMonth.total : 0);
      expenseData.push(expensesForMonth ? expensesForMonth.total : 0);
      userRegistrationData.push(registrationsForMonth ? registrationsForMonth.count : 0);
    }

    res.render('admin/analytics', {
      title: 'Admin Analytics | Budget Buddy',
      expensesByCategory,
      incomeByCategory,
      chartData: {
        months: lastSixMonths,
        incomeData,
        expenseData,
        userRegistrationData
      },
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      dateRange: req.query.dateRange || '30',
      currentPath: '/admin/analytics'
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Show user management
// @route   GET /admin/users
exports.getUsers = async (req, res) => {
  try {
    // Get query parameters for filtering and sorting
    const { search, status, sort } = req.query;

    // Build query
    let query = {};

    // Search filter
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Status filter
    if (status === 'verified') {
      query.isVerified = true;
    } else if (status === 'unverified') {
      query.isVerified = false;
    }

    // Get users with pagination
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    // Determine sort order
    let sortOption = { createdAt: -1 }; // Default: newest first

    if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (sort === 'name') {
      sortOption = { firstName: 1, lastName: 1 };
    }

    // Get users
    const users = await User.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const totalUsers = await User.countDocuments(query);
    const totalPages = Math.ceil(totalUsers / limit);

    // Get user stats
    const userStats = await Promise.all([
      Expense.aggregate([
        { $group: { _id: '$user', count: { $sum: 1 } } }
      ]),
      Budget.aggregate([
        { $group: { _id: '$user', count: { $sum: 1 } } }
      ]),
      Reminder.aggregate([
        { $group: { _id: '$user', count: { $sum: 1 } } }
      ])
    ]);

    // Create a map of user stats
    const expenseStats = new Map(userStats[0].map(item => [item._id.toString(), item.count]));
    const budgetStats = new Map(userStats[1].map(item => [item._id.toString(), item.count]));
    const reminderStats = new Map(userStats[2].map(item => [item._id.toString(), item.count]));

    // Add stats to user objects
    const usersWithStats = users.map(user => {
      const userId = user._id.toString();
      return {
        ...user._doc,
        expenses: expenseStats.get(userId) || 0,
        budgets: budgetStats.get(userId) || 0,
        reminders: reminderStats.get(userId) || 0
      };
    });

    res.render('admin/users', {
      title: 'User Management | Budget Buddy',
      users: usersWithStats,
      currentPath: '/admin/users',
      pagination: {
        page,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      },
      filters: {
        search: search || '',
        status: status || 'all',
        sort: sort || 'newest'
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Update user status (verified/unverified)
// @route   PUT /admin/users/:id/status
exports.updateUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Toggle verification status
    user.isVerified = !user.isVerified;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isVerified ? 'verified' : 'unverified'} successfully`,
      isVerified: user.isVerified
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update user admin status
// @route   PUT /admin/users/:id/admin
exports.updateUserAdmin = async (req, res) => {
  try {
    // Prevent admin from removing their own admin privileges
    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own admin status'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Toggle admin status
    user.isAdmin = !user.isAdmin;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isAdmin ? 'promoted to admin' : 'demoted from admin'} successfully`,
      isAdmin: user.isAdmin
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get user details
// @route   GET /admin/users/:id
exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get user stats
    const [expenses, budgets, reminders] = await Promise.all([
      Expense.countDocuments({ user: user._id }),
      Budget.countDocuments({ user: user._id }),
      Reminder.countDocuments({ user: user._id })
    ]);

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        isVerified: user.isVerified,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt,
        stats: {
          expenses,
          budgets,
          reminders
        }
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update user details
// @route   PUT /admin/users/:id
exports.updateUser = async (req, res) => {
  try {
    const { firstName, lastName, email } = req.body;

    // Validate input
    if (!firstName || !lastName || !email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate that names don't contain numbers
    if (/\d/.test(firstName)) {
      return res.status(400).json({
        success: false,
        message: 'First name cannot contain numbers'
      });
    }

    if (/\d/.test(lastName)) {
      return res.status(400).json({
        success: false,
        message: 'Last name cannot contain numbers'
      });
    }

    // Check if email is already taken by another user
    const existingUser = await User.findOne({ email, _id: { $ne: req.params.id } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email is already in use'
      });
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { firstName, lastName, email },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete user
// @route   DELETE /admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    // Prevent admin from deleting themselves
    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Delete user's data
    await Promise.all([
      Expense.deleteMany({ user: user._id }),
      Budget.deleteMany({ user: user._id }),
      Income.deleteMany({ user: user._id }),
      Reminder.deleteMany({ user: user._id }),
      User.findByIdAndDelete(user._id)
    ]);

    res.status(200).json({
      success: true,
      message: 'User and all associated data deleted successfully'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Export users data
// @route   GET /admin/users/export
exports.exportUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -visaNumber -verificationToken -verificationTokenExpires -resetPasswordToken -resetPasswordExpires');

    // Create CSV header
    let csv = 'ID,First Name,Last Name,Email,Verified,Admin,Created At\n';

    // Add user data
    users.forEach(user => {
      csv += `${user._id},${user.firstName},${user.lastName},${user.email},${user.isVerified},${user.isAdmin},${user.createdAt}\n`;
    });

    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=users.csv');

    // Send CSV data
    res.status(200).send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get dashboard data for AJAX refresh
// @route   GET /admin/dashboard-data
exports.getDashboardData = async (req, res) => {
  try {
    // Get counts
    const userCount = await User.countDocuments();
    const expenseCount = await Expense.countDocuments();
    const budgetCount = await Budget.countDocuments();
    const incomeCount = await Income.countDocuments();
    const reminderCount = await Reminder.countDocuments();

    // Get recent users with verification status
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('firstName lastName email createdAt isVerified isAdmin');

    // Get total expenses and income
    const totalExpenses = await Expense.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const totalIncome = await Income.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    // Get recent activity (expenses and income)
    const recentActivity = await Promise.all([
      Expense.find()
        .sort({ date: -1 })
        .limit(5)
        .populate('user', 'firstName lastName')
        .select('amount category date description user'),
      Income.find()
        .sort({ date: -1 })
        .limit(5)
        .populate('user', 'firstName lastName')
        .select('amount category date description user')
    ]);

    // Combine and sort recent activity
    const combinedActivity = [
      ...recentActivity[0].map(item => ({
        type: 'expense',
        amount: item.amount,
        category: item.category,
        date: item.date,
        description: item.description,
        user: item.user
      })),
      ...recentActivity[1].map(item => ({
        type: 'income',
        amount: item.amount,
        category: item.category,
        date: item.date,
        description: item.description,
        user: item.user
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    // Calculate current balance
    const currentBalance = (totalIncome.length > 0 ? totalIncome[0].total : 0) -
      (totalExpenses.length > 0 ? totalExpenses[0].total : 0);

    // Get system alerts/notifications
    const alerts = [];

    // Check for unverified users
    const unverifiedUsersCount = await User.countDocuments({ isVerified: false });
    if (unverifiedUsersCount > 0) {
      alerts.push({
        type: 'warning',
        message: `${unverifiedUsersCount} unverified user${unverifiedUsersCount > 1 ? 's' : ''} pending approval`,
        link: '/admin/users?status=unverified'
      });
    }

    // Check for negative balance users
    const usersWithNegativeBalance = await User.aggregate([
      {
        $lookup: {
          from: 'incomes',
          localField: '_id',
          foreignField: 'user',
          as: 'incomes'
        }
      },
      {
        $lookup: {
          from: 'expenses',
          localField: '_id',
          foreignField: 'user',
          as: 'expenses'
        }
      },
      {
        $addFields: {
          totalIncome: { $sum: '$incomes.amount' },
          totalExpense: { $sum: '$expenses.amount' }
        }
      },
      {
        $match: {
          $expr: { $gt: ['$totalExpense', '$totalIncome'] }
        }
      },
      {
        $count: 'count'
      }
    ]);

    const negativeBalanceCount = usersWithNegativeBalance.length > 0 ? usersWithNegativeBalance[0].count : 0;
    if (negativeBalanceCount > 0) {
      alerts.push({
        type: 'danger',
        message: `${negativeBalanceCount} user${negativeBalanceCount > 1 ? 's' : ''} with negative balance`,
        link: '/admin/analytics'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        counts: {
          users: userCount,
          expenses: expenseCount,
          budgets: budgetCount,
          incomes: incomeCount,
          reminders: reminderCount
        },
        financials: {
          totalExpenses: totalExpenses.length > 0 ? totalExpenses[0].total : 0,
          totalIncome: totalIncome.length > 0 ? totalIncome[0].total : 0,
          currentBalance
        },
        recentUsers,
        recentActivity: combinedActivity,
        alerts
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
