const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { ensureAuth } = require('../middleware/auth');
const {
  getBudgets,
  getAddBudget,
  postAddBudget,
  getEditBudget,
  putEditBudget,
  deleteBudget,
  addIncome,
  deleteIncome,
  getBudgetNotifications,
  markBudgetNotificationsAsRead
} = require('../controllers/budgetController');

// @desc    Get all budgets for a user
// @route   GET /budget
router.get('/', ensureAuth, getBudgets);

// @desc    Show add budget form
// @route   GET /budget/add
router.get('/add', ensureAuth, getAddBudget);

// @desc    Process add budget form
// @route   POST /budget/add
router.post(
  '/add',
  [
    check('name', 'Name is required').notEmpty(),
    check('amount', 'Amount is required').isNumeric(),
    check('category', 'Category is required').notEmpty()
  ],
  ensureAuth,
  postAddBudget
);

// @desc    Show edit budget form
// @route   GET /budget/edit/:id
router.get('/edit/:id', ensureAuth, getEditBudget);

// @desc    Process edit budget form
// @route   PUT /budget/edit/:id
router.put(
  '/edit/:id',
  [
    check('name', 'Name is required').notEmpty(),
    check('amount', 'Amount is required').isNumeric(),
    check('category', 'Category is required').notEmpty()
  ],
  ensureAuth,
  putEditBudget
);

// @desc    Delete budget
// @route   DELETE /budget/:id
router.delete('/:id', ensureAuth, deleteBudget);

// @desc    Add income
// @route   POST /budget/add-income
router.post(
  '/add-income',
  [
    check('amount', 'Amount is required').isNumeric(),
    check('category', 'Category is required').notEmpty()
  ],
  ensureAuth,
  addIncome
);

// @desc    Delete income
// @route   DELETE /budget/income/:id
router.delete('/income/:id', ensureAuth, deleteIncome);

// @desc    Get budget notifications
// @route   GET /budget/notifications
router.get('/notifications', ensureAuth, getBudgetNotifications);

// @desc    Mark budget notifications as read
// @route   POST /budget/notifications/mark-read
router.post('/notifications/mark-read', ensureAuth, markBudgetNotificationsAsRead);

module.exports = router;
